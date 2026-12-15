import { NextRequest, NextResponse } from 'next/server'
import { getPosts, createPost } from '@/lib/store'
import type { CreatePostInput } from '@/lib/types'
import { revalidateTag } from 'next/cache'

export async function GET() {
  try {
    const posts = await getPosts()
    return NextResponse.json({ posts })
  } catch (err) {
    console.error('[GET /api/posts]', err)
    return NextResponse.json({ error: 'Failed to load posts' }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()

    const { platforms, caption, videoUrl, imageUrl, postType, scheduledAt, note, status } = body

    if (!platforms || !Array.isArray(platforms) || platforms.length === 0) {
      return NextResponse.json({ error: 'At least one platform is required' }, { status: 400 })
    }
    if (!caption || typeof caption !== 'string' || caption.trim() === '') {
      return NextResponse.json({ error: 'Caption is required' }, { status: 400 })
    }
    if (!scheduledAt || typeof scheduledAt !== 'string') {
      return NextResponse.json({ error: 'scheduledAt is required' }, { status: 400 })
    }

    const data: CreatePostInput = {
      platforms,
      caption: caption.trim(),
      videoUrl: videoUrl?.trim() ?? '',
      imageUrl: imageUrl?.trim() || undefined,
      postType: postType ?? 'feed',
      scheduledAt,
      note: note?.trim() || undefined,
      status: status ?? 'draft',
    }

    const post = await createPost(data)
    revalidateTag('posts')
    return NextResponse.json({ post }, { status: 201 })
  } catch (err) {
    console.error('[POST /api/posts]', err)
    return NextResponse.json({ error: 'Failed to create post' }, { status: 500 })
  }
}
