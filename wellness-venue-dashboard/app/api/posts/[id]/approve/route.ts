import { NextRequest, NextResponse } from 'next/server'
import { getPost, updatePost } from '@/lib/store'
import { revalidateTag } from 'next/cache'

type Params = { params: { id: string } }

// POST /api/posts/[id]/approve — approve a draft post
export async function POST(_req: NextRequest, { params }: Params) {
  try {
    const post = await getPost(params.id)
    if (!post) return NextResponse.json({ error: 'Post not found' }, { status: 404 })

    if (post.status === 'published') {
      return NextResponse.json({ error: 'Post is already published' }, { status: 400 })
    }
    if (post.status === 'approved') {
      return NextResponse.json({ error: 'Post is already approved' }, { status: 400 })
    }

    const updated = await updatePost(params.id, { status: 'approved' })
    revalidateTag('posts')
    return NextResponse.json({ post: updated })
  } catch (err) {
    console.error('[POST /api/posts/[id]/approve]', err)
    return NextResponse.json({ error: 'Failed to approve post' }, { status: 500 })
  }
}

// DELETE /api/posts/[id]/approve — revoke approval, revert to draft
export async function DELETE(_req: NextRequest, { params }: Params) {
  try {
    const post = await getPost(params.id)
    if (!post) return NextResponse.json({ error: 'Post not found' }, { status: 404 })

    if (post.status === 'published') {
      return NextResponse.json({ error: 'Cannot revoke approval of a published post' }, { status: 400 })
    }
    if (post.status !== 'approved') {
      return NextResponse.json({ error: 'Post is not approved' }, { status: 400 })
    }

    const updated = await updatePost(params.id, { status: 'draft' })
    revalidateTag('posts')
    return NextResponse.json({ post: updated })
  } catch (err) {
    console.error('[DELETE /api/posts/[id]/approve]', err)
    return NextResponse.json({ error: 'Failed to revoke approval' }, { status: 500 })
  }
}
