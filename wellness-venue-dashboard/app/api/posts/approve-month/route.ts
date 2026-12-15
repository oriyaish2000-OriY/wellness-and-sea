import { NextRequest, NextResponse } from 'next/server'
import { getPosts, updatePost } from '@/lib/store'
import { revalidateTag } from 'next/cache'

export async function POST(req: NextRequest) {
  try {
    const { month } = await req.json() // e.g. "2026-09"
    if (!month || !/^\d{4}-\d{2}$/.test(month)) {
      return NextResponse.json({ error: 'Invalid month format. Use YYYY-MM.' }, { status: 400 })
    }

    const allPosts = await getPosts()
    const draftsInMonth = allPosts.filter(
      (p) => p.status === 'draft' && p.scheduledAt.startsWith(month)
    )

    if (draftsInMonth.length === 0) {
      return NextResponse.json({ approved: 0, month })
    }

    let approved = 0
    for (const post of draftsInMonth) {
      await updatePost(post.id, { status: 'approved' })
      approved++
    }

    revalidateTag('posts')
    return NextResponse.json({ approved, month })
  } catch (err) {
    console.error('[POST /api/posts/approve-month]', err)
    return NextResponse.json({ error: 'Internal error' }, { status: 500 })
  }
}
