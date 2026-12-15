import { format, toZonedTime, fromZonedTime } from 'date-fns-tz'
import { startOfWeek, addDays, addWeeks, subWeeks, parseISO } from 'date-fns'
import type { WeekDay, CalendarDay } from './types'

export const IL_TIMEZONE = 'Asia/Jerusalem'

// Calendar days to show (Sun=0, Mon=1, Tue=2, Wed=3, Thu=4, Fri=5, Sat=6)
export const CALENDAR_DAYS: CalendarDay[] = [0, 1, 2, 3, 4, 5, 6]

const DAY_LABELS: Record<CalendarDay, { hebrew: string; englishAbbr: string }> = {
  0: { hebrew: 'ראשון', englishAbbr: 'SUN' },
  1: { hebrew: 'שני', englishAbbr: 'MON' },
  2: { hebrew: 'שלישי', englishAbbr: 'TUE' },
  3: { hebrew: 'רביעי', englishAbbr: 'WED' },
  4: { hebrew: 'חמישי', englishAbbr: 'THU' },
  5: { hebrew: 'שישי', englishAbbr: 'FRI' },
  6: { hebrew: 'שבת', englishAbbr: 'SAT' },
}

/**
 * Returns the Sunday that starts the week containing the given date,
 * in Israel time.
 */
export function getWeekStart(date: Date, weekOffset = 0): Date {
  const ilDate = toZonedTime(date, IL_TIMEZONE)
  const sunday = startOfWeek(ilDate, { weekStartsOn: 0 })
  return weekOffset !== 0
    ? weekOffset > 0
      ? addWeeks(sunday, weekOffset)
      : subWeeks(sunday, Math.abs(weekOffset))
    : sunday
}

/**
 * Returns the 7 week days we display for a given week-start date.
 */
export function getWeekDays(weekStart: Date): WeekDay[] {
  return CALENDAR_DAYS.map((jsDay) => {
    const date = addDays(weekStart, jsDay)
    return {
      jsDay,
      hebrewName: DAY_LABELS[jsDay].hebrew,
      englishAbbr: DAY_LABELS[jsDay].englishAbbr,
      date,
    }
  })
}

/**
 * Format a JS Date to a human-readable Israel time string: "09:30 IL"
 */
export function formatILTime(date: Date | string): string {
  if (!date) return '--:-- IL'
  const d = typeof date === 'string' ? parseISO(date) : date
  if (isNaN(d.getTime())) return '--:-- IL'
  const zoned = toZonedTime(d, IL_TIMEZONE)
  return format(zoned, 'HH:mm', { timeZone: IL_TIMEZONE }) + ' IL'
}

/**
 * Format a date to "Tue, 3 Sep"
 */
export function formatShortDate(date: Date | string): string {
  const d = typeof date === 'string' ? parseISO(date) : date
  const zoned = toZonedTime(d, IL_TIMEZONE)
  return format(zoned, 'EEE, d MMM', { timeZone: IL_TIMEZONE })
}

/**
 * Format full date + time in Israel timezone: "Tuesday 3 Sep 2026, 09:30 IL"
 */
export function formatFullDateTime(date: Date | string): string {
  const d = typeof date === 'string' ? parseISO(date) : date
  const zoned = toZonedTime(d, IL_TIMEZONE)
  return format(zoned, "EEEE d MMM yyyy, HH:mm '(IL)'", { timeZone: IL_TIMEZONE })
}

/**
 * Given a local Israel date string "2026-09-04" and time "09:30",
 * returns an ISO string in UTC.
 */
export function ilDateTimeToISO(dateStr: string, timeStr: string): string {
  const localDt = `${dateStr}T${timeStr}:00`
  const utcDate = fromZonedTime(localDt, IL_TIMEZONE)
  return utcDate.toISOString()
}

/**
 * Extract the date part (YYYY-MM-DD) from an ISO string, in Israel timezone.
 */
export function isoToILDate(iso: string): string {
  if (!iso) return ''
  const d = parseISO(iso)
  if (isNaN(d.getTime())) return ''
  const zoned = toZonedTime(d, IL_TIMEZONE)
  return format(zoned, 'yyyy-MM-dd', { timeZone: IL_TIMEZONE })
}

/**
 * Extract the time part (HH:MM) from an ISO string, in Israel timezone.
 */
export function isoToILTime(iso: string): string {
  if (!iso) return '--:--'
  const d = parseISO(iso)
  if (isNaN(d.getTime())) return '--:--'
  const zoned = toZonedTime(d, IL_TIMEZONE)
  return format(zoned, 'HH:mm', { timeZone: IL_TIMEZONE })
}

/**
 * Truncate text to n chars with ellipsis.
 */
export function truncate(text: string, n: number): string {
  if (text.length <= n) return text
  return text.slice(0, n).trimEnd() + '…'
}

/**
 * Check if a post's scheduledAt falls on a given calendar date (in IL tz).
 */
export function postFallsOnDate(scheduledAt: string, date: Date): boolean {
  if (!scheduledAt) return false
  const postDate = isoToILDate(scheduledAt)
  const ilDate = toZonedTime(date, IL_TIMEZONE)
  const dayStr = format(ilDate, 'yyyy-MM-dd', { timeZone: IL_TIMEZONE })
  return postDate === dayStr
}

/**
 * Human-readable countdown like "in 2h 35m" or "3 days ago"
 */
export function relativeTime(iso: string): string {
  const target = parseISO(iso)
  const now = new Date()
  const diffMs = target.getTime() - now.getTime()
  const diffSec = Math.round(diffMs / 1000)

  if (Math.abs(diffSec) < 60) return diffSec >= 0 ? 'in a moment' : 'just now'

  const diffMin = Math.round(diffSec / 60)
  if (Math.abs(diffMin) < 60) {
    return diffMin > 0 ? `in ${diffMin}m` : `${Math.abs(diffMin)}m ago`
  }

  const diffHrs = Math.round(diffMin / 60)
  if (Math.abs(diffHrs) < 24) {
    return diffHrs > 0 ? `in ${diffHrs}h` : `${Math.abs(diffHrs)}h ago`
  }

  const diffDays = Math.round(diffHrs / 24)
  return diffDays > 0 ? `in ${diffDays}d` : `${Math.abs(diffDays)}d ago`
}

/**
 * Returns the IL date string for today + offset days.
 */
export function todayIL(offsetDays = 0): string {
  const now = new Date()
  const ilNow = toZonedTime(now, IL_TIMEZONE)
  const target = addDays(ilNow, offsetDays)
  return format(target, 'yyyy-MM-dd', { timeZone: IL_TIMEZONE })
}

/**
 * Get week dates for a select dropdown (current + next week day options).
 * Returns an array of { label, value } for each valid day in current and next week.
 */
export function getScheduleOptions(): Array<{ label: string; value: string; weekLabel: string }> {
  const now = new Date()
  const weekStart = getWeekStart(now, 0)
  const nextWeekStart = getWeekStart(now, 1)

  const results: Array<{ label: string; value: string; weekLabel: string }> = []

  for (const weekOffset of [0, 1]) {
    const ws = weekOffset === 0 ? weekStart : nextWeekStart
    const label = weekOffset === 0 ? 'This week' : 'Next week'
    for (const jsDay of CALENDAR_DAYS) {
      const date = addDays(ws, jsDay)
      const ilDate = toZonedTime(date, IL_TIMEZONE)
      const dateStr = format(ilDate, 'yyyy-MM-dd', { timeZone: IL_TIMEZONE })
      const dayLabel = DAY_LABELS[jsDay]
      results.push({
        value: dateStr,
        label: `${dayLabel.englishAbbr} ${format(ilDate, 'd MMM', { timeZone: IL_TIMEZONE })}`,
        weekLabel: label,
      })
    }
  }

  return results
}
