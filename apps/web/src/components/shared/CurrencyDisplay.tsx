'use client'

import { useLocale } from 'next-intl'
import { formatJOD } from '@hawsh/shared'

interface Props {
  amount: number
  className?: string
}

export function CurrencyDisplay({ amount, className }: Props) {
  const locale = useLocale() as 'ar' | 'en'
  return <span className={className}>{formatJOD(amount, locale)}</span>
}
