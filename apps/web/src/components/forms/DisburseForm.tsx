'use client'

import { useState } from 'react'
import { useTranslations } from 'next-intl'
import { useRouter } from 'next/navigation'

interface Props {
  loanId: string
  locale: 'ar' | 'en'
}

export function DisburseForm({ loanId, locale }: Props) {
  const t = useTranslations()
  const router = useRouter()
  const [method, setMethod] = useState('')
  const [ref, setRef] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')

    const res = await fetch(`/api/v1/loans/${loanId}/disburse`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ disbursementMethod: method, disbursementRef: ref || undefined }),
    })

    if (!res.ok) {
      const data = await res.json()
      setError(data.error ?? t('errors.serverError'))
      setLoading(false)
      return
    }

    router.refresh()
  }

  const methods = ['BANK_TRANSFER', 'CASH', 'CLIQ', 'MOBILE_WALLET', 'CHECK']

  return (
    <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-5">
      <h2 className="font-semibold text-yellow-800 mb-4">
        {locale === 'ar' ? 'صرف القرض' : 'Disburse Loan'}
      </h2>

      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">{error}</div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            {locale === 'ar' ? 'طريقة الصرف' : 'Disbursement Method'}
          </label>
          <select
            value={method}
            onChange={(e) => setMethod(e.target.value)}
            required
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
          >
            <option value="">{locale === 'ar' ? 'اختر الطريقة' : 'Select method'}</option>
            {methods.map((m) => (
              <option key={m} value={m}>{t(`payment.method.${m}`)}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            {t('payment.reference')} ({locale === 'ar' ? 'اختياري' : 'optional'})
          </label>
          <input
            type="text"
            value={ref}
            onChange={(e) => setRef(e.target.value)}
            dir="ltr"
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-yellow-600 text-white rounded-lg py-2.5 font-medium hover:bg-yellow-700 transition disabled:opacity-50"
        >
          {loading ? t('common.loading') : (locale === 'ar' ? 'تأكيد الصرف وإنشاء جدول السداد' : 'Confirm Disbursement & Generate Schedule')}
        </button>
      </form>
    </div>
  )
}
