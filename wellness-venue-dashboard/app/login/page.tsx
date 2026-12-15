'use client'

import { useState, FormEvent } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Suspense } from 'react'

function LoginForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const from = searchParams.get('from') ?? '/'

  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      const res = await fetch('/api/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      })

      if (res.ok) {
        router.push(from)
        router.refresh()
      } else {
        const data = await res.json()
        setError(data.error ?? 'סיסמה שגויה')
      }
    } catch {
      setError('שגיאת חיבור — נסה שוב')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-bg flex items-center justify-center px-4">
      <div className="w-full max-w-sm animate-slide-up">
        {/* Logo */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-3 mb-4">
            <span className="text-3xl">🌊</span>
            <span className="text-2xl font-serif text-ink">WELLNESS&amp;VENUE</span>
          </div>
          <p className="text-ink-muted text-sm">לוח תוכן</p>
        </div>

        {/* Card */}
        <div className="sp-card">
          <h1 className="text-lg font-semibold text-ink mb-1">כניסה</h1>
          <p className="text-ink-muted text-sm mb-6">הזן את סיסמת הדשבורד להמשך.</p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="sp-label" htmlFor="password">
                סיסמה
              </label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="sp-input"
                autoFocus
                autoComplete="current-password"
                required
              />
            </div>

            {error && (
              <p className="text-status-failed-text text-sm bg-status-failed/20 border border-status-failed/40 rounded-lg px-4 py-2">
                {error}
              </p>
            )}

            <button type="submit" className="btn-gold w-full justify-center" disabled={loading}>
              {loading ? (
                <>
                  <SpinnerIcon />
                  מתחבר…
                </>
              ) : (
                'כניסה ללוח'
              )}
            </button>
          </form>
        </div>

        <p className="text-center text-ink-faint text-xs mt-8">
          WELLNESS&amp;VENUE לוח תוכן — כלי פנימי
        </p>
      </div>
    </div>
  )
}

function SpinnerIcon() {
  return (
    <svg
      className="animate-spin h-4 w-4"
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
    >
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path
        className="opacity-75"
        fill="currentColor"
        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
      />
    </svg>
  )
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-bg flex items-center justify-center">
          <div className="text-ink-muted">טוען…</div>
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  )
}
