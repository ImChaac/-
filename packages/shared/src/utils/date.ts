import type { Locale } from './currency.js'

/**
 * Format a date in both Gregorian and optionally Hijri calendar.
 * Uses the ar-JO locale for Arabic display.
 */
export function formatDate(date: Date, locale: Locale = 'ar'): string {
  return new Intl.DateTimeFormat(locale === 'ar' ? 'ar-JO' : 'en-JO', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(date)
}

/**
 * Format a date in Hijri calendar (Arabic only).
 * Uses ar-SA-u-ca-islamic locale for Islamic calendar.
 */
export function formatHijriDate(date: Date): string {
  return new Intl.DateTimeFormat('ar-SA-u-ca-islamic', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(date)
}

/**
 * Format a date with both Gregorian and Hijri calendar.
 * Example: "١٥ رمضان ١٤٤٥ / ٢٥ مارس ٢٠٢٤"
 */
export function formatDualDate(date: Date): string {
  const hijri = formatHijriDate(date)
  const gregorian = formatDate(date, 'ar')
  return `${hijri} / ${gregorian}`
}

/**
 * Returns true if a date is in the past (overdue).
 */
export function isOverdue(dueDate: Date): boolean {
  return new Date() > dueDate
}

/**
 * Returns the number of days a date is past due (negative means future).
 */
export function daysPastDue(dueDate: Date): number {
  const diffMs = Date.now() - dueDate.getTime()
  return Math.floor(diffMs / (1000 * 60 * 60 * 24))
}
