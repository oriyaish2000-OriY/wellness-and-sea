import { getPost } from '@/lib/store'
import { notFound } from 'next/navigation'
import { Suspense } from 'react'
import PostFormClient from '../PostFormClient'

export async function generateMetadata({ params }: { params: { id: string } }) {
  const post = await getPost(params.id)
  if (!post) return { title: 'פוסט לא נמצא' }
  return { title: `עריכת פוסט — WELLNESS&VENUE לוח תוכן` }
}

export default async function EditPostPage({ params }: { params: { id: string } }) {
  const post = await getPost(params.id)
  if (!post) notFound()

  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-bg flex items-center justify-center text-ink-muted">
          טוען…
        </div>
      }
    >
      <PostFormClient mode="edit" post={post} />
    </Suspense>
  )
}
