import { NextRequest, NextResponse } from 'next/server'
import { Redis } from '@upstash/redis'
import { getDueApprovedPosts, updatePost } from '@/lib/store'
import { publishPost } from '@/lib/publisher'
import { revalidateTag } from 'next/cache'

const redis = new Redis({
  url: process.env.UPSTASH_REDIS_REST_URL!,
  token: process.env.UPSTASH_REDIS_REST_TOKEN!,
})

const LOCK_KEY = 'cron:lock'
const LOCK_TTL = 300 // seconds — max time a cron run is expected to take

// Max posts to process per cron run.
// Each day has 4 posting slots. Processing up to 8 clears both today's posts
// AND any backlog from missed runs the day before (e.g. after an outage).
const MAX_POSTS_PER_RUN = 8

export async function POST(req: NextRequest) {
  // Verify cron secret
  const authHeader = req.headers.get('authorization')
  const cronSecret = process.env.CRON_SECRET

  if (!cronSecret) {
    console.warn('[CRON] CRON_SECRET is not set — endpoint is unprotected')
  } else if (authHeader !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  // ── Distributed mutex ─────────────────────────────────────────────────────
  const lockAcquired = await redis.set(LOCK_KEY, '1', { nx: true, ex: LOCK_TTL })
  if (!lockAcquired) {
    console.log('[CRON] Another instance is already running — skipping')
    return NextResponse.json({ skipped: true, reason: 'cron already running' })
  }

  const summary = {
    checked: 0,
    published: 0,
    failed: 0,
    results: [] as Array<{ id: string; status: string; error?: string }>,
  }

  try {
    const allDue = await getDueApprovedPosts()
    const duePosts = allDue.slice(0, MAX_POSTS_PER_RUN)
    summary.checked = allDue.length

    for (const post of duePosts) {
      // Mark as 'published' BEFORE the slow API calls so a concurrent
      // cron run doesn't pick up the same post and publish it twice.
      const lockedAt = new Date().toISOString()
      await updatePost(post.id, { status: 'published', publishedAt: lockedAt })

      try {
        const result = await publishPost(post)

        if (result.error && !result.fbPostId && !result.igPostId) {
          // Complete failure — revert to failed so the user can retry
          await updatePost(post.id, {
            status: 'failed',
            publishedAt: undefined,
            errorMessage: result.error,
          })
          summary.failed++
          summary.results.push({ id: post.id, status: 'failed', error: result.error })
        } else {
          // At least partial success — finalize with the real IDs
          await updatePost(post.id, {
            status: 'published',
            publishedAt: lockedAt,
            fbPostId: result.fbPostId,
            igPostId: result.igPostId,
            errorMessage: result.error ?? undefined,
          })
          summary.published++
          summary.results.push({ id: post.id, status: 'published' })
        }
      } catch (postErr) {
        const msg = postErr instanceof Error ? postErr.message : 'Unknown error'
        await updatePost(post.id, { status: 'failed', publishedAt: undefined, errorMessage: msg })
        summary.failed++
        summary.results.push({ id: post.id, status: 'failed', error: msg })
      }
    }

    if (summary.published > 0 || summary.failed > 0) {
      revalidateTag('posts')
    }
    return NextResponse.json(summary)
  } catch (err) {
    console.error('[CRON] Fatal error:', err)
    return NextResponse.json({ error: 'Cron job failed', ...summary }, { status: 500 })
  } finally {
    // Always release the lock so the next scheduled run can proceed
    await redis.del(LOCK_KEY)
  }
}

// Allow Vercel cron to call via GET as well
export async function GET(req: NextRequest) {
  return POST(req)
}
