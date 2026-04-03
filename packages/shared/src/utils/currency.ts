/**
 * JOD (Jordanian Dinar) currency utilities.
 * JOD uses 3 decimal places — the smallest unit is the Fils (1 JOD = 1000 Fils).
 * Arabic locale (ar-JO) uses Arabic-Indic numerals and "د.أ" symbol.
 */

export type Locale = 'ar' | 'en'

/**
 * Format a number as JOD currency.
 * Examples:
 *   formatJOD(1234.5, 'ar') → "١٬٢٣٤٫٥٠٠ د.أ"
 *   formatJOD(1234.5, 'en') → "JOD 1,234.500"
 */
export function formatJOD(amount: number, locale: Locale = 'ar'): string {
  return new Intl.NumberFormat(locale === 'ar' ? 'ar-JO' : 'en-JO', {
    style: 'currency',
    currency: 'JOD',
    minimumFractionDigits: 3,
    maximumFractionDigits: 3,
  }).format(amount)
}

/**
 * Format a number as a plain JOD amount (no currency symbol).
 */
export function formatJODAmount(amount: number, locale: Locale = 'ar'): string {
  return new Intl.NumberFormat(locale === 'ar' ? 'ar-JO' : 'en-JO', {
    minimumFractionDigits: 3,
    maximumFractionDigits: 3,
  }).format(amount)
}

/**
 * Format a percentage value (0.085 → "8.50%").
 */
export function formatPercent(rate: number, locale: Locale = 'ar'): string {
  return new Intl.NumberFormat(locale === 'ar' ? 'ar-JO' : 'en-JO', {
    style: 'percent',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(rate)
}
