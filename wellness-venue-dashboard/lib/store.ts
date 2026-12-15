import { Redis } from '@upstash/redis'
import { v4 as uuidv4 } from 'uuid'
import type { Post, CreatePostInput, UpdatePostInput } from './types'

// Upstash Redis client — reads UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN from env
const redis = new Redis({
  url: process.env.UPSTASH_REDIS_REST_URL!,
  token: process.env.UPSTASH_REDIS_REST_TOKEN!,
})

const POST_KEY = (id: string) => `post:${id}`
const INDEX_KEY = 'posts:index' // sorted set: score=scheduledAt timestamp, member=id

/**
 * Retrieve all posts sorted by scheduledAt ascending.
 * Returns [] on Redis error (quota exceeded / connection error).
 */
export async function getPosts(): Promise<Post[]> {
  try {
    const ids = await redis.zrange<string[]>(INDEX_KEY, 0, -1)
    if (!ids || ids.length === 0) return []

    const pipeline = redis.pipeline()
    for (const id of ids) {
      pipeline.get(POST_KEY(id))
    }
    const results = await pipeline.exec()

    const posts: Post[] = []
    for (const result of results) {
      if (result && typeof result === 'object' && !Array.isArray(result)) {
        const p = result as Post
        // Skip posts with missing or unparseable scheduledAt — they'd crash the calendar render
        if (p.scheduledAt && !isNaN(new Date(p.scheduledAt).getTime())) {
          posts.push(p)
        }
      }
    }

    return posts.sort(
      (a, b) => new Date(a.scheduledAt).getTime() - new Date(b.scheduledAt).getTime()
    )
  } catch {
    // Redis threw (quota exceeded, network error) — return empty
    return []
  }
}

/**
 * Retrieve a single post by ID.
 */
export async function getPost(id: string): Promise<Post | null> {
  const post = await redis.get<Post>(POST_KEY(id))
  return post ?? null
}

/**
 * Create a new post. Returns the created post.
 */
export async function createPost(data: CreatePostInput): Promise<Post> {
  const id = uuidv4()
  const post: Post = {
    ...data,
    id,
    status: data.status ?? 'draft',
    createdAt: new Date().toISOString(),
    videoUrl: data.videoUrl ?? '',
  }

  const score = new Date(post.scheduledAt).getTime()

  await Promise.all([
    redis.set(POST_KEY(id), post),
    redis.zadd(INDEX_KEY, { score, member: id }),
  ])

  return post
}

/**
 * Update an existing post. Returns the updated post.
 */
export async function updatePost(id: string, data: UpdatePostInput): Promise<Post | null> {
  const existing = await getPost(id)
  if (!existing) return null

  const updated: Post = { ...existing, ...data }

  const pipeline = redis.pipeline()
  pipeline.set(POST_KEY(id), updated)

  if (data.scheduledAt && data.scheduledAt !== existing.scheduledAt) {
    const newScore = new Date(data.scheduledAt).getTime()
    pipeline.zadd(INDEX_KEY, { score: newScore, member: id })
  }

  await pipeline.exec()
  return updated
}

/**
 * Delete a post (only if not published).
 */
export async function deletePost(id: string): Promise<boolean> {
  const existing = await getPost(id)
  if (!existing) return false
  if (existing.status === 'published') return false

  await Promise.all([
    redis.del(POST_KEY(id)),
    redis.zrem(INDEX_KEY, id),
  ])

  return true
}

/**
 * Get all posts with status=approved where scheduledAt <= now.
 * Used by the cron job.
 * Returns [] on Redis errors (quota exceeded, network issues) — cron will retry next cycle.
 */
export async function getDueApprovedPosts(): Promise<Post[]> {
  try {
    const nowScore = Date.now()

    const ids = await redis.zrange<string[]>(INDEX_KEY, 0, nowScore, { byScore: true })
    if (!ids || ids.length === 0) return []

    const pipeline = redis.pipeline()
    for (const id of ids) {
      pipeline.get(POST_KEY(id))
    }
    const results = await pipeline.exec()

    const posts: Post[] = []
    for (const result of results) {
      if (result && typeof result === 'object' && !Array.isArray(result)) {
        const post = result as Post
        if (post.status === 'approved' && post.scheduledAt) {
          posts.push(post)
        }
      }
    }

    return posts
  } catch (err) {
    console.error('[getDueApprovedPosts] Redis error — skipping this cron run:', err instanceof Error ? err.message : err)
    return []
  }
}
