import { Suspense } from 'react'
import PostFormClient from '../PostFormClient'

export const metadata = {
  title: 'פוסט חדש — WELLNESS&VENUE לוח תוכן',
}

export default function NewPostPage({
  searchParams,
}: {
  searchParams?: { date?: string }
}) {
  const prefilledDate = searchParams?.date

  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-bg flex items-center justify-center text-ink-muted">
          טוען…
        </div>
      }
    >
      <PostFormClient mode="create" prefilledDate={prefilledDate} />
    </Suspense>
  )
}
