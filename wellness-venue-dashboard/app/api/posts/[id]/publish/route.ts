import { NextRequest, NextResponse } from 'next/server'
import { getPost, updatePost } from '@/lib/store'
import { publishPost } from '@/lib/publisher'
import { revalidateTag } from 'next/cache'

type Params = { params: { id: string } }

export async function POST(_req: NextRequest, { params }: Params) {
  try {
    const post = await getPost(params.id)
    if (!post) return NextResponse.json({ error: 'Post not found' }, { status: 404 })

    if (post.status === 'published') {
      return NextResponse.json({ error: 'Post already published' }, { status: 400 })
    }
    if (post.status === 'draft') {
      return NextResponse.json({ error: 'Approve the post before publishing' }, { status: 400 })
    }

    const result = await publishPost(post)

    const hasSuccess = Boolean(result.fbPostId || result.igPostId)

    const updated = await updatePost(post.id, {
      status: hasSuccess ? 'published' : 'failed',
      publishedAt: hasSuccess ? new Date().toISOString() : undefined,
      fbPostId: result.fbPostId,
      igPostId: result.igPostId,
      errorMessage: result.error,
    })

    revalidateTag('posts')
    return NextResponse.json({ post: updated, result })
  } catch (err) {
    console.error('[POST /api/posts/[id]/publish]', err)
    return NextResponse.json({ error: 'Publish failed' }, { status: 500 })
  }
}
