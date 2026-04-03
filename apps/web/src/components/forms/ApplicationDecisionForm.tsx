'use client'

import { useState } from 'react'
import { useTranslations } from 'next-intl'
import { useRouter } from 'next/navigation'

interface Props {
  applicationId: string
  product: { minAmount: number; maxAmount: number; minTermMonths: number; maxTermMonths: number }
  locale: 'ar' | 'en'
}

export function ApplicationDecisionForm({ applicationId, product, locale }: Props) {
  const t = useTranslations()
  const router = useRouter()
  const [decision, setDecision] = useState<'APPROVED' | 'REJECTED' | ''>('')
  const [approvedAmount, setApprovedAmount] = useState('')
  const [approvedTermMonths, setApprovedTermMonths] = useState('')
  const [reviewerNotes, setReviewerNotes] = useState('')
  const [rejectionReason, setRejectionReason] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!decision) return
    setLoading(true)
    setError('')

    const body: any = { decision, reviewerNotes }
    if (decision === 'APPROVED') {
      body.approvedAmount = parseFloat(approvedAmount)
      body.approvedTermMonths = parseInt(approvedTermMonths)
    } else {
      body.rejectionReason = rejectionReason
    }

    const res = await fetch(`/api/v1/applications/${applicationId}/decision`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })

    if (!res.ok) {
      const data = await res.json()
      setError(data.error ?? t('errors.serverError'))
      setLoading(false)
      return
    }

    router.refresh()
  }

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5">
      <h2 className="font-semibold text-gray-800 mb-5">
        {locale === 'ar' ? 'قرار الطلب' : 'Application Decision'}
      </h2>

      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Decision buttons */}
        <div className="flex gap-3">
          <button
            type="button"
            onClick={() => setDecision('APPROVED')}
            className={`flex-1 py-3 rounded-lg font-medium text-sm border-2 transition ${
              decision === 'APPROVED'
                ? 'border-green-500 bg-green-50 text-green-700'
                : 'border-gray-200 text-gray-600 hover:border-green-300'
            }`}
          >
            ✓ {t('common.approve')}
          </button>
          <button
            type="button"
            onClick={() => setDecision('REJECTED')}
            className={`flex-1 py-3 rounded-lg font-medium text-sm border-2 transition ${
              decision === 'REJECTED'
                ? 'border-red-500 bg-red-50 text-red-700'
                : 'border-gray-200 text-gray-600 hover:border-red-300'
            }`}
          >
            ✗ {t('common.reject')}
          </button>
        </div>

        {decision === 'APPROVED' && (
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                {locale === 'ar' ? 'المبلغ المعتمد (د.أ)' : 'Approved Amount (JOD)'}
              </label>
              <input
                type="number"
                value={approvedAmount}
                onChange={(e) => setApprovedAmount(e.target.value)}
                required
                min={product.minAmount}
                max={product.maxAmount}
                step="0.001"
                dir="ltr"
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                {locale === 'ar' ? 'المدة المعتمدة (أشهر)' : 'Approved Term (months)'}
              </label>
              <input
                type="number"
                value={approvedTermMonths}
                onChange={(e) => setApprovedTermMonths(e.target.value)}
                required
                min={product.minTermMonths}
                max={product.maxTermMonths}
                dir="ltr"
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
              />
            </div>
          </div>
        )}

        {decision === 'REJECTED' && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {locale === 'ar' ? 'سبب الرفض' : 'Rejection Reason'}
            </label>
            <textarea
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              required
              rows={3}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm resize-none"
            />
          </div>
        )}

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            {locale === 'ar' ? 'ملاحظات داخلية (اختيارية)' : 'Internal Notes (optional)'}
          </label>
          <textarea
            value={reviewerNotes}
            onChange={(e) => setReviewerNotes(e.target.value)}
            rows={2}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm resize-none"
          />
        </div>

        {decision && (
          <button
            type="submit"
            disabled={loading}
            className={`w-full py-2.5 rounded-lg font-medium text-sm text-white transition disabled:opacity-50 ${
              decision === 'APPROVED' ? 'bg-green-600 hover:bg-green-700' : 'bg-red-600 hover:bg-red-700'
            }`}
          >
            {loading
              ? t('common.loading')
              : decision === 'APPROVED'
              ? (locale === 'ar' ? 'تأكيد القبول' : 'Confirm Approval')
              : (locale === 'ar' ? 'تأكيد الرفض' : 'Confirm Rejection')}
          </button>
        )}
      </form>
    </div>
  )
}
