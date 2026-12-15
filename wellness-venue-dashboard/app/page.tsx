import { getPosts } from '@/lib/store'
import { getWeekStart, getWeekDays } from '@/lib/utils'
import CalendarClient from './CalendarClient'
import type { Post } from '@/lib/types'

// Always fetch fresh from Redis — never cache
export const dynamic = 'force-dynamic'
export const revalidate = 0

export default async function DashboardPage({
  searchParams,
}: {
  searchParams?: { week?: string }
}) {
  let posts: Post[] = []
  try {
    posts = await getPosts()
  } catch {
    posts = []
  }

  const weekStr = searchParams?.week
  const weekOffset = weekStr !== undefined ? parseInt(weekStr, 10) : 0
  // Guard against NaN (e.g. ?week=abc) — default to current week
  const safeOffset = Number.isFinite(weekOffset) ? weekOffset : 0

  const now = new Date()
  const weekStart = getWeekStart(now, safeOffset)
  const weekDays = getWeekDays(weekStart)

  return (
    <CalendarClient
      posts={posts}
      weekDays={weekDays}
      weekOffset={safeOffset}
      weekStart={weekStart.toISOString()}
    />
  )
}
