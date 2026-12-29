'use client'

import React, { useState, FormEvent } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import toast from 'react-hot-toast'
import type { Post, Platform, PostType } from '@/lib/types'
import {
  ilDateTimeToISO,
  isoToILDate,
  isoToILTime,
  formatFullDateTime,
  relativeTime,
  todayIL,
} from '@/lib/utils'

interface Props {
  mode: 'create' | 'edit'
  post?: Post
  prefilledDate?: string
}

// ── Spinner ──────────────────────────────────────────────────────────────────

function Spinner({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg
      className={`animate-spin ${className}`}
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
    >
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
    </svg>
  )
}

// ── Platform checkbox ────────────────────────────────────────────────────────

function PlatformCheckbox({
  platform,
  checked,
  onChange,
  disabled,
}: {
  platform: Platform
  checked: boolean
  onChange: (v: boolean) => void
  disabled: boolean
}) {
  const labels: Record<Platform, { name: string; color: string; bg: string }> = {
    facebook: { name: 'Facebook', color: 'text-blue-300', bg: 'bg-blue-900/30 border-blue-800/60' },
    instagram: { name: 'Instagram', color: 'text-pink-300', bg: 'bg-pink-900/30 border-pink-800/60' },
  }
  const meta = labels[platform]

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={`flex items-center gap-2.5 px-4 py-3 rounded-lg border transition-all text-sm font-medium
        ${checked ? meta.bg + ' ' + meta.color : 'border-border bg-bg-elevated text-ink-muted hover:border-border-strong hover:text-ink'}
        ${disabled ? 'opacity-40 cursor-not-allowed' : 'cursor-pointer'}
      `}
    >
      <span
        className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 transition-all
          ${checked ? 'bg-current border-current' : 'border-ink-muted/50'}
        `}
      >
        {checked && (
          <svg className="w-2.5 h-2.5 text-bg" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
          </svg>
        )}
      </span>
      {meta.name}
    </button>
  )
}

// ── Status banner ────────────────────────────────────────────────────────────

function StatusBanner({ post }: { post: Post }) {
  const configs = {
    draft: {
      bg: 'bg-status-draft/20 border-status-draft/40',
      text: 'text-status-draft-text',
      icon: '○',
      label: 'טיוטה',
      desc: 'פוסט זה שמור אך לא אושר. הוא לא יפורסם.',
    },
    approved: {
      bg: 'bg-gold/10 border-gold/40',
      text: 'text-gold-light',
      icon: '✓',
      label: 'מאושר',
      desc: `מתוזמן ל-${formatFullDateTime(post.scheduledAt)} · ${relativeTime(post.scheduledAt)}`,
    },
    published: {
      bg: 'bg-status-published/10 border-status-published/30',
      text: 'text-status-published-text',
      icon: '✦',
      label: 'פורסם',
      desc: post.publishedAt ? `פורסם ${formatFullDateTime(post.publishedAt)}` : 'פורסם',
    },
    failed: {
      bg: 'bg-status-failed/20 border-status-failed/40',
      text: 'text-status-failed-text',
      icon: '✕',
      label: 'נכשל',
      desc: post.errorMessage ?? 'הפרסום נכשל.',
    },
    scheduled: {
      bg: 'bg-sky-900/20 border-sky-800/40',
      text: 'text-sky-300',
      icon: '◷',
      label: 'מתוזמן',
      desc: `מתוזמן ל-${formatFullDateTime(post.scheduledAt)} · ${relativeTime(post.scheduledAt)}`,
    },
  }

  const c = configs[post.status as keyof typeof configs] ?? configs.draft

  return (
    <div className={`flex items-start gap-3 border rounded-xl px-4 py-3 mb-6 ${c.bg}`}>
      <span className={`text-lg font-bold ${c.text} mt-0.5`}>{c.icon}</span>
      <div>
        <p className={`font-semibold text-sm ${c.text}`}>{c.label}</p>
        <p className="text-ink-muted text-sm">{c.desc}</p>
        {post.postType && post.postType !== 'feed' && (
          <span className={`inline-block text-[10px] font-semibold px-2 py-0.5 rounded mt-1 ${
            post.postType === 'story'
              ? 'bg-purple-900/40 text-purple-300 border border-purple-800/50'
              : 'bg-blue-900/30 text-blue-300 border border-blue-800/50'
          }`}>
            {post.postType === 'story' ? '◎ STORY' : '▶ REEL'}
          </span>
        )}
        {post.status === 'published' && (post.fbPostId || post.igPostId) && (
          <p className="text-ink-muted text-xs mt-1">
            {post.fbPostId && `✓ FB: ${post.fbPostId}`}
            {post.fbPostId && post.igPostId && ' · '}
            {post.igPostId && `✓ IG: ${post.igPostId}`}
          </p>
        )}
        {post.status === 'published' && post.errorMessage && (
          <p className="text-status-failed-text text-xs mt-1.5">
            ⚠ {post.platforms?.includes('facebook') && !post.fbPostId ? 'Facebook נכשל: ' : ''}
            {post.platforms?.includes('instagram') && !post.igPostId ? 'Instagram נכשל: ' : ''}
            {post.errorMessage}
          </p>
        )}
      </div>
    </div>
  )
}

// ── Main form component ──────────────────────────────────────────────────────

export default function PostFormClient({ mode, post, prefilledDate }: Props) {
  const router = useRouter()
  const isEdit = mode === 'edit'
  const [currentPost, setCurrentPost] = useState<Post | undefined>(post)
  const isPublished = currentPost?.status === 'published'
  const isReadOnly = isPublished

  // ── Form state ──
  const [platforms, setPlatforms] = useState<Platform[]>(
    post?.platforms ?? ['facebook', 'instagram']
  )
  const [caption, setCaption] = useState(post?.caption ?? '')
  const [mediaType, setMediaType] = useState<'video' | 'image'>(
    post?.imageUrl && !post?.videoUrl ? 'image' : 'video'
  )
  const [videoUrl, setVideoUrl] = useState(post?.videoUrl ?? '')
  const [imageUrl, setImageUrl] = useState(post?.imageUrl ?? '')
  const [postType, setPostType] = useState<PostType>(() => {
    if (post?.postType) return post.postType
    return (post?.videoUrl && !post?.imageUrl) ? 'reel' : 'feed'
  })
  const [note, setNote] = useState(post?.note ?? '')

  // Schedule
  const defaultDate = isEdit
    ? isoToILDate(post!.scheduledAt)
    : prefilledDate ?? todayIL()
  const defaultTime = isEdit ? isoToILTime(post!.scheduledAt) : '09:00'

  const [scheduleDate, setScheduleDate] = useState(defaultDate)
  const [scheduleTime, setScheduleTime] = useState(defaultTime)

  // UI state
  const [saving, setSaving] = useState(false)
  const [approving, setApproving] = useState(false)
  const [publishing, setPublishing] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [deleteConfirm, setDeleteConfirm] = useState(false)

  // Caption text alignment
  const [captionAlign, setCaptionAlign] = useState<'left' | 'center' | 'right'>('right')

  function handleMediaTypeChange(t: 'video' | 'image') {
    setMediaType(t)
    if (t === 'video') {
      if (postType === 'feed') setPostType('reel')
    } else {
      if (postType === 'reel') setPostType('feed')
    }
  }

  function togglePlatform(p: Platform, checked: boolean) {
    if (checked) {
      setPlatforms((prev) => (prev.includes(p) ? prev : [...prev, p]))
    } else {
      setPlatforms((prev) => prev.filter((x) => x !== p))
    }
  }

  function buildPayload(status?: 'draft' | 'approved') {
    const scheduledAt = ilDateTimeToISO(scheduleDate, scheduleTime)
    const resolvedStatus = status ?? currentPost?.status ?? 'draft'
    return {
      platforms,
      caption,
      videoUrl: mediaType === 'video' ? videoUrl : '',
      imageUrl: mediaType === 'image' ? imageUrl : undefined,
      postType,
      scheduledAt,
      note: note || undefined,
      status: resolvedStatus,
    }
  }

  function validate(): string | null {
    if (platforms.length === 0) return 'בחר לפחות פלטפורמה אחת.'
    if (!caption.trim()) return 'כיתוב הוא שדה חובה.'
    if (!scheduleDate) return 'בחר תאריך תזמון.'
    if (!scheduleTime) return 'בחר שעת תזמון.'
    return null
  }

  async function handleSave(targetStatus?: 'draft' | 'approved') {
    const err = validate()
    if (err) { toast.error(err); return }

    setSaving(true)
    try {
      const url = isEdit ? `/api/posts/${currentPost!.id}` : '/api/posts'
      const method = isEdit ? 'PUT' : 'POST'
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(buildPayload(targetStatus)),
      })
      const data = await res.json()

      if (!res.ok) {
        toast.error(data.error ?? 'שמירה נכשלה')
        return
      }

      toast.success(isEdit ? 'פוסט עודכן.' : 'פוסט נוצר.')
      if (data.post) setCurrentPost(data.post)
      router.push(`/posts/${data.post.id}`)
      router.refresh()
    } catch {
      toast.error('שגיאת רשת — נסה שוב.')
    } finally {
      setSaving(false)
    }
  }

  async function handleApprove() {
    if (!currentPost) return
    setApproving(true)
    try {
      const res = await fetch(`/api/posts/${currentPost.id}/approve`, { method: 'POST' })
      const data = await res.json()
      if (!res.ok) { toast.error(data.error ?? 'אישור נכשל'); return }
      if (data.post) setCurrentPost(data.post)
      toast.success('פוסט אושר — יפורסם בזמן המתוזמן.')
      router.refresh()
    } catch {
      toast.error('שגיאת רשת.')
    } finally {
      setApproving(false)
    }
  }

  async function handlePublishNow() {
    if (!currentPost) return
    setPublishing(true)
    try {
      const res = await fetch(`/api/posts/${currentPost.id}/publish`, { method: 'POST' })
      const data = await res.json()
      if (!res.ok) {
        toast.error(data.error ?? 'פרסום נכשל')
        return
      }
      if (data.post) setCurrentPost(data.post)
      const r = data.result
      const fbOk = r.fbPostId ? '✓ Facebook' : ''
      const igOk = r.igPostId ? '✓ Instagram' : ''
      const parts = [fbOk, igOk].filter(Boolean).join(' · ')
      toast.success(parts ? `פורסם — ${parts}` : 'פורסם')
      router.refresh()
    } catch {
      toast.error('שגיאת רשת.')
    } finally {
      setPublishing(false)
    }
  }

  async function handleRevokeApproval() {
    if (!currentPost) return
    setApproving(true)
    try {
      const res = await fetch(`/api/posts/${currentPost.id}/approve`, { method: 'DELETE' })
      const data = await res.json()
      if (!res.ok) { toast.error(data.error ?? 'ביטול אישור נכשל'); return }
      if (data.post) setCurrentPost(data.post)
      toast.success('האישור בוטל — הפוסט חזר לטיוטה.')
      router.refresh()
    } catch {
      toast.error('שגיאת רשת.')
    } finally {
      setApproving(false)
    }
  }

  async function handleDelete() {
    if (!currentPost) return
    if (!deleteConfirm) { setDeleteConfirm(true); return }
    setDeleting(true)
    try {
      const res = await fetch(`/api/posts/${currentPost.id}`, { method: 'DELETE' })
      const data = await res.json()
      if (!res.ok) { toast.error(data.error ?? 'מחיקה נכשלה'); return }
      toast.success('פוסט נמחק.')
      router.push('/')
      router.refresh()
    } catch {
      toast.error('שגיאת רשת.')
    } finally {
      setDeleting(false)
      setDeleteConfirm(false)
    }
  }

  return (
    <div className="min-h-screen bg-bg">
      {/* ── Header ── */}
      <header className="border-b border-border sticky top-0 z-20 bg-bg/95 backdrop-blur-sm">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 py-4 flex items-center gap-3">
          <button
            type="button"
            onClick={() => {
              const saved = sessionStorage.getItem('wv-last-week')
              const offset = saved ? parseInt(saved, 10) : 0
              router.push(offset === 0 ? '/' : `/?week=${offset}`)
            }}
            className="btn-ghost py-1.5 px-2.5"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            לוח
          </button>

          <span className="text-border-strong text-lg ml-1">/</span>
          <h1 className="font-serif text-ink text-lg">
            {isEdit ? 'עריכת פוסט' : 'פוסט חדש'}
          </h1>

          {/* Actions on right side of header */}
          {!isReadOnly && (
            <div className="ml-auto flex items-center gap-2">
              {isEdit && currentPost?.status === 'draft' && (
                <button
                  onClick={handleApprove}
                  disabled={approving}
                  className="btn-gold text-sm"
                >
                  {approving ? <Spinner /> : '✓ אשר'}
                </button>
              )}
              {isEdit && currentPost?.status === 'approved' && (
                <>
                  <button
                    onClick={handlePublishNow}
                    disabled={publishing}
                    className="btn-gold text-sm flex items-center gap-1.5"
                    title="פרסם עכשיו — לא להמתין ל-Cron"
                  >
                    {publishing ? (
                      <Spinner />
                    ) : (
                      <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" />
                      </svg>
                    )}
                    פרסם עכשיו
                  </button>
                  <button
                    onClick={handleRevokeApproval}
                    disabled={approving}
                    className="btn-ghost text-sm text-ink-muted"
                  >
                    {approving ? <Spinner /> : 'בטל אישור'}
                  </button>
                </>
              )}
            </div>
          )}
        </div>
      </header>

      {/* ── Body ── */}
      <main className="max-w-3xl mx-auto px-4 sm:px-6 py-8">
        {/* Status banner for edit mode */}
        {isEdit && currentPost && <StatusBanner post={currentPost} />}

        <form onSubmit={(e: FormEvent) => e.preventDefault()} className="space-y-8">
          {/* ── Platforms ── */}
          <section>
            <label className="sp-label">פלטפורמות</label>
            <div className="flex gap-3 flex-wrap">
              {(['facebook', 'instagram'] as Platform[]).map((p) => (
                <PlatformCheckbox
                  key={p}
                  platform={p}
                  checked={platforms.includes(p)}
                  onChange={(v) => togglePlatform(p, v)}
                  disabled={isReadOnly}
                />
              ))}
            </div>
          </section>

          {/* ── Caption ── */}
          <section>
            <div className="flex items-center justify-between mb-1.5">
              <label className="sp-label mb-0" htmlFor="caption">כיתוב</label>

              {/* Alignment toolbar */}
              <div className="flex items-center gap-0.5 bg-bg-elevated border border-border rounded-lg p-0.5">
                {([
                  { align: 'left',   title: 'יישור שמאל',   icon: (
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h10M4 14h16M4 18h10"/>
                    </svg>
                  )},
                  { align: 'center', title: 'יישור מרכז', icon: (
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M7 10h10M4 14h16M7 18h10"/>
                    </svg>
                  )},
                  { align: 'right',  title: 'יישור ימין',  icon: (
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M10 10h10M4 14h16M10 18h10"/>
                    </svg>
                  )},
                ] as { align: 'left' | 'center' | 'right'; title: string; icon: React.ReactNode }[]).map(({ align, title, icon }) => (
                  <button
                    key={align}
                    type="button"
                    title={title}
                    onClick={() => setCaptionAlign(align)}
                    className={`p-1.5 rounded transition-colors ${
                      captionAlign === align
                        ? 'bg-gold/20 text-gold'
                        : 'text-ink-muted hover:text-ink'
                    }`}
                  >
                    {icon}
                  </button>
                ))}
              </div>
            </div>

            <textarea
              id="caption"
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder="כתוב את כיתוב הפוסט כאן…"
              className="sp-textarea min-h-[160px]"
              style={{
                textAlign: captionAlign,
                direction: captionAlign === 'right' ? 'rtl' : 'ltr',
              }}
              rows={7}
              disabled={isReadOnly}
            />
            <p className="text-ink-muted text-xs mt-1.5 text-right">
              {caption.length} תווים
            </p>
          </section>

          {/* ── Media ── */}
          <section>
            <div className="flex items-center gap-4 mb-3">
              <label className="sp-label mb-0">מדיה</label>
              {!isReadOnly && (
                <div className="flex rounded-lg border border-border overflow-hidden text-xs font-medium">
                  <button
                    type="button"
                    onClick={() => handleMediaTypeChange('video')}
                    className={`px-3 py-1.5 transition-colors ${
                      mediaType === 'video'
                        ? 'bg-bg-elevated text-gold'
                        : 'text-ink-muted hover:text-ink'
                    }`}
                  >
                    וידאו
                  </button>
                  <button
                    type="button"
                    onClick={() => handleMediaTypeChange('image')}
                    className={`px-3 py-1.5 transition-colors ${
                      mediaType === 'image'
                        ? 'bg-bg-elevated text-gold'
                        : 'text-ink-muted hover:text-ink'
                    }`}
                  >
                    תמונה
                  </button>
                </div>
              )}
            </div>

            {mediaType === 'video' ? (
              <div>
                <input
                  type="url"
                  value={videoUrl}
                  onChange={(e) => setVideoUrl(e.target.value)}
                  placeholder="https://pub-....r2.dev/wellness-venue/videos/.... .mp4"
                  className="sp-input"
                  disabled={isReadOnly}
                />
                <p className="text-ink-muted text-xs mt-1.5">
                  קישור ישיר ל-.mp4 מ-R2 או Google Drive — חייב להיות נגיש לציבור.
                </p>
              </div>
            ) : (
              <div>
                <input
                  type="url"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  placeholder="https://pub-....r2.dev/wellness-venue/images/....png"
                  className="sp-input"
                  disabled={isReadOnly}
                />
                <p className="text-ink-muted text-xs mt-1.5">
                  קישור ציבורי לתמונה (JPEG או PNG מומלץ).
                </p>
              </div>
            )}
          </section>

          {/* ── Post Type ── */}
          <section>
            <label className="sp-label">סוג פוסט</label>
            <div className="flex gap-3 flex-wrap">
              {(mediaType === 'video'
                ? [
                    { value: 'reel' as PostType,  label: 'Reel',       desc: 'IG Reels + FB Reels', icon: '▶' },
                    { value: 'feed' as PostType,  label: 'Feed Video', desc: 'מופיע בפיד הרגיל',    icon: '▦' },
                    { value: 'story' as PostType, label: 'Story',      desc: 'נמחק אחרי 24 שעות',   icon: '◎' },
                  ]
                : [
                    { value: 'feed' as PostType,  label: 'Feed Post',  desc: 'מופיע בפיד הרגיל',    icon: '▦' },
                    { value: 'story' as PostType, label: 'Story',      desc: 'נמחק אחרי 24 שעות',   icon: '◎' },
                  ]
              ).map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  disabled={isReadOnly}
                  onClick={() => setPostType(opt.value)}
                  className={`flex items-center gap-3 px-4 py-3 rounded-lg border transition-all text-sm font-medium
                    ${postType === opt.value
                      ? opt.value === 'story'
                        ? 'bg-purple-900/30 border-purple-700/60 text-purple-300'
                        : opt.value === 'reel'
                          ? 'bg-blue-900/30 border-blue-700/60 text-blue-300'
                          : 'bg-bg-elevated border-gold/50 text-gold'
                      : 'border-border bg-bg-elevated text-ink-muted hover:border-border-strong hover:text-ink'
                    }
                    ${isReadOnly ? 'opacity-40 cursor-not-allowed' : 'cursor-pointer'}
                  `}
                >
                  <span className="text-base">{opt.icon}</span>
                  <span>
                    <span className="block">{opt.label}</span>
                    <span className="block text-[11px] font-normal opacity-70 mt-0.5">{opt.desc}</span>
                  </span>
                  {postType === opt.value && (
                    <svg className="w-4 h-4 ml-1 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                    </svg>
                  )}
                </button>
              ))}
            </div>
            {postType === 'reel' && mediaType === 'video' && (
              <p className="text-blue-400/80 text-xs mt-2">
                Reel — יפורסם כ-Instagram Reel ו-Facebook Reel. ממדי וידאו אידיאליים: 1080×1920 (9:16), עד 90 שניות.
              </p>
            )}
            {postType === 'story' && (
              <p className="text-purple-400/80 text-xs mt-2">
                {mediaType === 'video'
                  ? 'Story וידאו — יפורסם דרך Facebook Video Stories ו-Instagram Stories. עד 60 שניות.'
                  : 'סטורי — יפורסם דרך Facebook Photo Stories ו-Instagram Stories. ממדי תמונה אידיאליים: 1080×1920 (9:16).'}
              </p>
            )}
          </section>

          {/* ── Schedule ── */}
          <section>
            <label className="sp-label">
              {`תזמון (שעון ישראל, UTC${new Date().toLocaleString('en', { timeZone: 'Asia/Jerusalem', timeZoneName: 'shortOffset' }).match(/GMT([+-]\d+)/)?.[1] ?? '+2'})`}
            </label>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-ink-muted mb-1">תאריך</label>
                <input
                  type="date"
                  value={scheduleDate}
                  onChange={(e) => setScheduleDate(e.target.value)}
                  className="sp-input"
                  disabled={isReadOnly}
                />
              </div>
              <div>
                <label className="block text-xs text-ink-muted mb-1">שעה (IL)</label>
                <input
                  type="time"
                  value={scheduleTime}
                  onChange={(e) => setScheduleTime(e.target.value)}
                  className="sp-input"
                  disabled={isReadOnly}
                />
              </div>
            </div>
            {scheduleDate && scheduleTime && (
              <p className="text-ink-muted text-xs mt-2">
                מתוזמן ל-{' '}
                <span className="text-gold font-medium">
                  {formatFullDateTime(ilDateTimeToISO(scheduleDate, scheduleTime))}
                </span>
              </p>
            )}
          </section>

          {/* ── Internal note ── */}
          <section>
            <label className="sp-label" htmlFor="note">
              הערה פנימית{' '}
              <span className="text-ink-faint normal-case font-normal tracking-normal">
                (אופציונלי, לא מתפרסם)
              </span>
            </label>
            <textarea
              id="note"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="תזכורת, הקשר, או כל מה שמועיל…"
              className="sp-textarea min-h-[72px]"
              rows={3}
              disabled={isReadOnly}
            />
          </section>

          {/* ── Action buttons ── */}
          {!isReadOnly && (
            <section className="border-t border-border pt-6 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => handleSave(isEdit ? undefined : 'draft')}
                disabled={saving}
                className="btn-gold-outline"
              >
                {saving ? <Spinner /> : null}
                {isEdit ? 'שמור שינויים' : 'שמור כטיוטה'}
              </button>

              {(!isEdit || currentPost?.status === 'draft') && (
                <button
                  type="button"
                  onClick={() => handleSave('approved')}
                  disabled={saving}
                  className="btn-gold"
                >
                  {saving ? <Spinner /> : null}
                  שמור ואשר
                </button>
              )}

              <span className="text-ink-faint text-xs">
                פוסטים מאושרים מתפרסמים אוטומטית בזמן המתוזמן.
              </span>

              {/* Delete — only in edit mode */}
              {isEdit && (
                <div className="ml-auto">
                  {deleteConfirm ? (
                    <div className="flex items-center gap-2">
                      <span className="text-status-failed-text text-sm">למחוק פוסט זה?</span>
                      <button
                        type="button"
                        onClick={handleDelete}
                        disabled={deleting}
                        className="btn-danger text-xs px-3 py-1.5"
                      >
                        {deleting ? <Spinner /> : 'כן, מחק'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteConfirm(false)}
                        className="btn-ghost text-xs px-3 py-1.5"
                      >
                        ביטול
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setDeleteConfirm(true)}
                      className="btn-ghost text-xs text-status-failed-text/70 hover:text-status-failed-text"
                    >
                      מחק פוסט
                    </button>
                  )}
                </div>
              )}
            </section>
          )}

          {/* Read-only footer for published posts */}
          {isReadOnly && (
            <section className="border-t border-border pt-6">
              <p className="text-ink-muted text-sm">
                פוסט זה פורסם ולא ניתן לערוך אותו.
              </p>
            </section>
          )}
        </form>
      </main>
    </div>
  )
}
