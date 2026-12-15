import { NextRequest, NextResponse } from 'next/server'
import { getPost, updatePost, deletePost } from '@/lib/store'
import type { UpdatePostInput } from '@/lib/types'
import { revalidateTag } from 'next/cache'

type Params = { params: { id: string } }

export async function GET(_req: NextRequest, { params }: Params) {
  try {
    const post = await getPost(params.id)
    if (!post) return NextResponse.json({ error: 'Post not found' }, { status: 404 })
    return NextResponse.json({ post })
  } catch (err) {
    console.error('[GET /api/posts/[id]]', err)
    return NextResponse.json({ error: 'Failed to load post' }, { status: 500 })
  }
}

export async function PUT(req: NextRequest, { params }: Params) {
  try {
    const existing = await getPost(params.id)
    if (!existing) return NextResponse.json({ error: 'Post not found' }, { status: 404 })

    if (existing.status === 'published') {
      return NextResponse.json({ error: 'Cannot edit a published post' }, { status: 403 })
    }

    const body = await req.json()
    const { platforms, caption, videoUrl, imageUrl, postType, scheduledAt, note, status } = body

    const updates: UpdatePostInput = {}
    if (platforms !== undefined) updates.platforms = platforms
    if (caption !== undefined) updates.caption = caption.trim()
    if (videoUrl !== undefined) updates.videoUrl = videoUrl.trim()
    if (imageUrl !== undefined) updates.imageUrl = imageUrl?.trim() || undefined
    if (postType !== undefined) updates.postType = postType
    if (scheduledAt !== undefined) updates.scheduledAt = scheduledAt
    if (note !== undefined) updates.note = note?.trim() || undefined
    if (status !== undefined) updates.status = status

    const updated = await updatePost(params.id, updates)
    revalidateTag('posts')
    return NextResponse.json({ post: updated })
  } catch (err) {
    console.error('[PUT /api/posts/[id]]', err)
    return NextResponse.json({ error: 'Failed to update post' }, { status: 500 })
  }
}

export async function DELETE(_req: NextRequest, { params }: Params) {
  try {
    const existing = await getPost(params.id)
    if (!existing) return NextResponse.json({ error: 'Post not found' }, { status: 404 })

    if (existing.status === 'published') {
      return NextResponse.json({ error: 'Cannot delete a published post' }, { status: 403 })
    }

    const ok = await deletePost(params.id)
    if (!ok) return NextResponse.json({ error: 'Delete failed' }, { status: 500 })

    revalidateTag('posts')
    return NextResponse.json({ success: true })
  } catch (err) {
    console.error('[DELETE /api/posts/[id]]', err)
    return NextResponse.json({ error: 'Failed to delete post' }, { status: 500 })
  }
}
