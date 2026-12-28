'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState, useEffect } from 'react'
import type { Post, PostStatus, WeekDay } from '@/lib/types'
import {
  formatILTime,
  formatShortDate,
  truncate,
  postFallsOnDate,
} from '@/lib/utils'
import { format, toZonedTime } from 'date-fns-tz'

const IL_TZ = 'Asia/Jerusalem'

interface Props {
  posts: Post[]
  weekDays: WeekDay[]
  weekOffset: number
  weekStart: string
}

// ── Status helpers ──────────────────────────────────────────────────────────

const STATUS_BADGE: Record<PostStatus, string> = {
  draft: 'badge-draft',
  approved: 'badge-approved',
  published: 'badge-published',
  failed: 'badge-failed',
}

const STATUS_LABEL: Record<PostStatus, string> = {
  draft: 'טיוטה',
  approved: 'מאושר',
  published: 'פורסם',
  failed: 'נכשל',
}

const STATUS_DOT: Record<PostStatus, string> = {
  draft: 'bg-status-draft-text',
  approved: 'bg-gold',
  published: 'bg-status-published-text',
  failed: 'bg-status-failed-text',
}

// ── Slot label helper ───────────────────────────────────────────────────────
// Returns colored label based on UTC hour of scheduledAt

function getSlotLabel(scheduledAt: string): {
  label: string
  className: string
} | null {
  if (!scheduledAt) return null
  const d = new Date(scheduledAt)
  if (isNaN(d.getTime())) return null
  const utcHour = d.getUTCHours()

  if (utcHour === 6) {
    return {
      label: 'REEL 09:00',
      className:
        'bg-gold/20 text-gold border border-gold/40 text-[9px] font-bold px-1.5 py-0.5 rounded',
    }
  }
  if (utcHour === 10) {
    return {
      label: 'STORY 13:00 👩',
      className:
        'bg-accent/20 text-accent border border-accent/40 text-[9px] font-bold px-1.5 py-0.5 rounded',
    }
  }
  if (utcHour === 16) {
    return {
      label: 'STORY 19:00 🧘',
      className:
        'bg-accent-2/20 text-accent-2 border border-accent-2/40 text-[9px] font-bold px-1.5 py-0.5 rounded',
    }
  }
  if (utcHour === 18) {
    return {
      label: 'STORY 21:00',
      className:
        'bg-purple-900/30 text-purple-300 border border-purple-800/40 text-[9px] font-bold px-1.5 py-0.5 rounded',
    }
  }
  return null
}

// ── Platform icon ───────────────────────────────────────────────────────────

function PlatformBadge({ platform }: { platform: 'facebook' | 'instagram' }) {
  if (platform === 'facebook') {
    return (
      <span
        className="inline-flex items-center justify-center w-5 h-5 rounded text-[10px] font-bold bg-blue-900/50 text-blue-300 border border-blue-800/50"
        title="Facebook"
      >
        f
      </span>
    )
  }
  return (
    <span
      className="inline-flex items-center justify-center w-5 h-5 rounded text-[10px] font-bold bg-pink-900/50 text-pink-300 border border-pink-800/50"
      title="Instagram"
    >
      IG
    </span>
  )
}

// ── Post card on calendar ───────────────────────────────────────────────────

function CalendarPostCard({ post }: { post: Post }) {
  const slotLabel = getSlotLabel(post.scheduledAt)

  return (
    <Link
      href={`/posts/${post.id}`}
      className="block bg-bg-elevated border border-border hover:border-border-strong rounded-lg p-2.5 transition-all hover:bg-[#0d2626] group cursor-pointer animate-fade-in"
    >
      <div className="flex items-start gap-2 mb-1.5">
        <span className={`${STATUS_BADGE[post.status]} text-[10px] px-1.5 py-0`}>
          <span className={`inline-block w-1.5 h-1.5 rounded-full ${STATUS_DOT[post.status]}`} />
          {STATUS_LABEL[post.status]}
        </span>
        <span className="ml-auto text-ink-muted text-[11px] shrink-0">
          {formatILTime(post.scheduledAt)}
        </span>
      </div>

      {/* Slot label */}
      {slotLabel && (
        <div className="mb-1.5">
          <span className={slotLabel.className}>{slotLabel.label}</span>
        </div>
      )}

      <p className="text-ink text-xs leading-snug line-clamp-2 mb-2 group-hover:text-gold transition-colors">
        {truncate(post.caption, 60)}
      </p>

      <div className="flex items-center gap-1.5">
        {post.platforms.map((p) => (
          <PlatformBadge key={p} platform={p} />
        ))}
        {post.videoUrl && (
          <span className="ml-auto text-[10px] text-ink-muted flex items-center gap-0.5">
            <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
              <path d="M2 6a2 2 0 012-2h6a2 2 0 012 2v8a2 2 0 01-2 2H4a2 2 0 01-2-2V6zm12.553 1.106A1 1 0 0014 8v4a1 1 0 00.553.894l2 1A1 1 0 0018 13V7a1 1 0 00-1.447-.894l-2 1z" />
            </svg>
            video
          </span>
        )}
        {post.imageUrl && !post.videoUrl && post.postType === 'story' && (
          <span className="ml-auto text-[10px] font-semibold flex items-center gap-0.5 text-purple-400 bg-purple-900/30 border border-purple-800/40 rounded px-1.5 py-0.5">
            <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
              <path d="M10 2a8 8 0 100 16A8 8 0 0010 2zm0 14a6 6 0 110-12 6 6 0 010 12z"/>
              <path d="M10 6a1 1 0 011 1v3a1 1 0 01-.293.707l-2 2a1 1 0 01-1.414-1.414L9 9.586V7a1 1 0 011-1z"/>
            </svg>
            STORY
          </span>
        )}
        {post.imageUrl && !post.videoUrl && post.postType !== 'story' && (
          <span className="ml-auto text-[10px] text-ink-muted flex items-center gap-0.5">
            <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z" clipRule="evenodd" />
            </svg>
            image
          </span>
        )}
      </div>
    </Link>
  )
}

// ── Day column ──────────────────────────────────────────────────────────────

function DayColumn({
  day,
  posts,
  isToday,
}: {
  day: WeekDay
  posts: Post[]
  isToday: boolean
}) {
  const dayPosts = posts
    .filter((p) => postFallsOnDate(p.scheduledAt, day.date))
    .sort(
      (a, b) =>
        new Date(a.scheduledAt).getTime() - new Date(b.scheduledAt).getTime()
    )

  const ilDate = toZonedTime(day.date, IL_TZ)
  const dayNum = format(ilDate, 'd', { timeZone: IL_TZ })
  const monthAbbr = format(ilDate, 'MMM', { timeZone: IL_TZ })

  return (
    <div className={`flex flex-col min-h-[400px] ${isToday ? 'opacity-100' : ''}`}>
      {/* Day header */}
      <div
        className={`flex flex-col items-center pb-3 mb-3 border-b ${
          isToday ? 'border-gold/40' : 'border-border'
        }`}
      >
        <span
          className={`text-xs font-semibold tracking-widest uppercase mb-1 ${
            isToday ? 'text-gold' : 'text-ink-muted'
          }`}
        >
          {day.englishAbbr}
        </span>
        <div
          className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
            isToday
              ? 'bg-gold text-bg'
              : 'bg-transparent text-ink'
          }`}
        >
          {dayNum}
        </div>
        <span className="text-[10px] text-ink-muted mt-0.5">{monthAbbr}</span>
        <span
          className="text-[10px] text-ink-faint mt-0.5 font-serif"
          title={`${day.englishAbbr} in Hebrew`}
        >
          {day.hebrewName}
        </span>
      </div>

      {/* Posts */}
      <div className="flex flex-col gap-2 flex-1">
        {dayPosts.map((post) => (
          <CalendarPostCard key={post.id} post={post} />
        ))}

        {/* Empty state / new post prompt */}
        <Link
          href={`/posts/new?date=${format(ilDate, 'yyyy-MM-dd', { timeZone: IL_TZ })}`}
          className={`flex items-center justify-center rounded-lg border border-dashed
            ${dayPosts.length === 0 ? 'flex-1 min-h-[80px]' : 'h-10 mt-1'}
            border-border-strong text-ink-faint hover:border-gold/40 hover:text-gold/70
            transition-all group`}
        >
          <span className="text-lg group-hover:scale-110 transition-transform">+</span>
        </Link>
      </div>
    </div>
  )
}

// ── Logout button ───────────────────────────────────────────────────────────

function LogoutButton() {
  const router = useRouter()

  async function handleLogout() {
    await fetch('/api/auth', { method: 'DELETE' })
    router.push('/login')
    router.refresh()
  }

  return (
    <button onClick={handleLogout} className="btn-ghost text-xs">
      התנתק
    </button>
  )
}

// ── Mobile list view ────────────────────────────────────────────────────────

function MobileListView({ posts, weekDays }: { posts: Post[]; weekDays: WeekDay[] }) {
  const allPosts: Array<{ day: WeekDay; post: Post }> = []

  for (const day of weekDays) {
    const dayPosts = posts
      .filter((p) => postFallsOnDate(p.scheduledAt, day.date))
      .sort((a, b) => new Date(a.scheduledAt).getTime() - new Date(b.scheduledAt).getTime())
    for (const post of dayPosts) {
      allPosts.push({ day, post })
    }
  }

  if (allPosts.length === 0) {
    return (
      <div className="text-center py-16 text-ink-muted">
        <p className="text-4xl mb-4">🌊</p>
        <p className="font-serif text-lg text-ink mb-2">אין פוסטים מתוזמנים השבוע</p>
        <p className="text-sm mb-6">צור את הפוסט הראשון שלך.</p>
        <Link href="/posts/new" className="btn-gold-outline">
          + פוסט חדש
        </Link>
      </div>
    )
  }

  return (
    <div className="space-y-3">
      {allPosts.map(({ day, post }) => (
        <Link
          key={post.id}
          href={`/posts/${post.id}`}
          className="block sp-card hover:border-border-strong transition-all"
        >
          <div className="flex items-center gap-3 mb-2">
            <span className="text-xs font-semibold text-gold">
              {day.englishAbbr} · {formatILTime(post.scheduledAt)}
            </span>
            <span className={`ml-auto ${STATUS_BADGE[post.status]} text-[10px]`}>
              {STATUS_LABEL[post.status]}
            </span>
          </div>
          <p className="text-ink text-sm leading-snug mb-2">{truncate(post.caption, 80)}</p>
          <div className="flex items-center gap-1.5">
            {post.platforms.map((p) => (
              <PlatformBadge key={p} platform={p} />
            ))}
          </div>
        </Link>
      ))}
    </div>
  )
}

// ── Week label ──────────────────────────────────────────────────────────────

function weekLabel(weekDays: WeekDay[], weekOffset: number): string {
  if (weekOffset === 0) return 'השבוע'
  if (weekOffset === 1) return 'שבוע הבא'
  if (weekOffset === -1) return 'שבוע שעבר'

  const first = weekDays[0]
  const last = weekDays[weekDays.length - 1]
  return `${formatShortDate(first.date)} – ${formatShortDate(last.date)}`
}

// ── Stats bar ───────────────────────────────────────────────────────────────

function StatsBar({ posts }: { posts: Post[] }) {
  const counts = {
    total: posts.length,
    draft: posts.filter((p) => p.status === 'draft').length,
    approved: posts.filter((p) => p.status === 'approved').length,
    published: posts.filter((p) => p.status === 'published').length,
    failed: posts.filter((p) => p.status === 'failed').length,
  }

  return (
    <div className="flex items-center gap-4 text-xs text-ink-muted flex-wrap">
      <span>{counts.total} פוסטים השבוע</span>
      {counts.draft > 0 && (
        <span className="flex items-center gap-1">
          <span className="w-1.5 h-1.5 rounded-full bg-status-draft-text inline-block" />
          {counts.draft} טיוטה
        </span>
      )}
      {counts.approved > 0 && (
        <span className="flex items-center gap-1">
          <span className="w-1.5 h-1.5 rounded-full bg-gold inline-block" />
          {counts.approved} מאושר
        </span>
      )}
      {counts.published > 0 && (
        <span className="flex items-center gap-1">
          <span className="w-1.5 h-1.5 rounded-full bg-status-published-text inline-block" />
          {counts.published} פורסם
        </span>
      )}
      {counts.failed > 0 && (
        <span className="flex items-center gap-1 text-status-failed-text">
          <span className="w-1.5 h-1.5 rounded-full bg-status-failed-text inline-block" />
          {counts.failed} נכשל
        </span>
      )}
    </div>
  )
}

// ── Main client component ───────────────────────────────────────────────────

export default function CalendarClient({ posts, weekDays, weekOffset, weekStart }: Props) {
  const router = useRouter()
  const [isRefreshing, setIsRefreshing] = useState(false)
  const [hidePublished, setHidePublished] = useState(false)
  const [approvingMonth, setApprovingMonth] = useState(false)

  // Persist current week so post-form back button returns here
  useEffect(() => {
    sessionStorage.setItem('wv-last-week', String(weekOffset))
  }, [weekOffset])

  // Determine today's day-of-week
  const now = new Date()
  const todayStr = format(toZonedTime(now, IL_TZ), 'yyyy-MM-dd', { timeZone: IL_TZ })

  // Current month from week start (first day of visible week)
  const currentMonth = weekStart.slice(0, 7) // "YYYY-MM"
  const currentMonthLabel = new Date(currentMonth + '-01').toLocaleDateString('he-IL', {
    month: 'long',
    year: 'numeric',
  })

  const visiblePosts = hidePublished
    ? posts.filter((p) => p.status !== 'published')
    : posts

  function navigate(offset: number) {
    const newOffset = weekOffset + offset
    if (newOffset === 0) {
      router.push('/')
    } else {
      router.push(`/?week=${newOffset}`)
    }
  }

  async function handleRefresh() {
    setIsRefreshing(true)
    router.refresh()
    setTimeout(() => setIsRefreshing(false), 800)
  }

  async function handleApproveMonth() {
    if (!confirm(`לאשר את כל הטיוטות ב${currentMonthLabel}?`)) return
    setApprovingMonth(true)
    try {
      const res = await fetch('/api/posts/approve-month', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ month: currentMonth }),
      })
      const data = await res.json()
      if (res.ok) {
        alert(`✓ אושרו ${data.approved} פוסטים ל${currentMonthLabel}`)
        router.refresh()
      } else {
        alert(`שגיאה: ${data.error}`)
      }
    } finally {
      setApprovingMonth(false)
    }
  }

  return (
    <div className="min-h-screen bg-bg">
      {/* ── Header ── */}
      <header className="border-b border-border sticky top-0 z-20 bg-bg/95 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex items-center gap-4">
          <div className="flex items-center gap-3">
            <span className="text-2xl select-none">🌊</span>
            <div>
              <h1 className="font-serif text-lg text-ink leading-none">WELLNESS&amp;VENUE</h1>
              <p className="text-ink-muted text-[11px] mt-0.5">לוח תוכן</p>
            </div>
          </div>

          <div className="ml-auto flex items-center gap-2">
            {/* Visual Content Hub */}
            <a
              href="/social/index.html"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-ghost text-xs flex items-center gap-1.5 text-ink-muted"
              title="Visual Content Hub — 35 גרפיקות ייחודיות"
            >
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              גרפיקות
            </a>

            {/* Hide Published toggle */}
            <button
              onClick={() => setHidePublished((v) => !v)}
              className={`btn-ghost text-xs flex items-center gap-1.5 ${hidePublished ? 'text-gold' : 'text-ink-muted'}`}
              title={hidePublished ? 'הצג פוסטים שפורסמו' : 'הסתר פוסטים שפורסמו'}
            >
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                {hidePublished ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                )}
              </svg>
              {hidePublished ? 'הצג פורסם' : 'הסתר פורסם'}
            </button>

            {/* Approve Month button */}
            <button
              onClick={handleApproveMonth}
              disabled={approvingMonth}
              className="btn-ghost text-xs flex items-center gap-1.5 text-gold border border-gold/30 hover:bg-gold/10 px-3"
              title={`אשר את כל הטיוטות ב${currentMonthLabel}`}
            >
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              {approvingMonth ? 'מאשר…' : `אשר חודש`}
            </button>

            <button
              onClick={handleRefresh}
              className="btn-ghost text-xs"
              disabled={isRefreshing}
              title="רענן"
            >
              <svg
                className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                />
              </svg>
            </button>
            <LogoutButton />
            <Link href="/posts/new" className="btn-gold text-sm">
              + פוסט חדש
            </Link>
          </div>
        </div>
      </header>

      {/* ── Week navigation ── */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5">
        <div className="flex items-center justify-between flex-wrap gap-4 mb-6">
          <div className="flex items-center gap-3">
            <button onClick={() => navigate(-1)} className="btn-ghost px-3 py-2">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>

            <div>
              <h2 className="text-base font-semibold text-ink">
                {weekLabel(weekDays, weekOffset)}
              </h2>
              <p className="text-xs text-ink-muted">
                {formatShortDate(weekDays[0].date)} – {formatShortDate(weekDays[weekDays.length - 1].date)}
              </p>
            </div>

            <button onClick={() => navigate(1)} className="btn-ghost px-3 py-2">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </button>

            {weekOffset !== 0 && (
              <button onClick={() => navigate(-weekOffset)} className="btn-ghost text-xs">
                היום
              </button>
            )}
          </div>

          <StatsBar posts={visiblePosts.filter((p) => {
            return weekDays.some((d) => postFallsOnDate(p.scheduledAt, d.date))
          })} />
        </div>

        {/* ── Desktop calendar grid ── */}
        <div className="hidden md:grid grid-cols-7 gap-4">
          {weekDays.map((day) => {
            const ilDate = toZonedTime(day.date, IL_TZ)
            const dayStr = format(ilDate, 'yyyy-MM-dd', { timeZone: IL_TZ })
            const isToday = dayStr === todayStr

            return (
              <DayColumn
                key={day.jsDay}
                day={day}
                posts={visiblePosts}
                isToday={isToday}
              />
            )
          })}
        </div>

        {/* ── Mobile list ── */}
        <div className="md:hidden">
          <MobileListView posts={visiblePosts} weekDays={weekDays} />
        </div>
      </div>
    </div>
  )
}
