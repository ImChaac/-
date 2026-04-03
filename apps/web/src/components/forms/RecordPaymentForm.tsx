'use client'

import { useState } from 'react'
import { useTranslations } from 'next-intl'
import { useRouter } from 'next/navigation'
import { formatJOD, formatDate } from '@hawsh/shared'

interface Installment {
  id: string
  installmentNumber: number
  totalDue: number
  dueDate: string
}

interface Props {
  loanId: string
  installments: Installment[]
  locale: 'ar' | 'en'
}

export function RecordPaymentForm({ loanId, installments, locale }: Props) {
  const t = useTranslations()
  const router = useRouter()
  const [amount, setAmount] = useState('')
  const [method, setMethod] = useState('')
  const [installmentId, setInstallmentId] = useState(installments[0]?.id ?? '')
  const [transactionRef, setTransactionRef] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')

    const res = await fetch('/api/v1/payments', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        loanId,
        installmentId: installmentId || undefined,
        amount: parseFloat(amount),
        method,
        transactionRef: transactionRef || undefined,
      }),
    })

    if (!res.ok) {
      const data = await res.json()
      setError(data.error ?? t('errors.serverError'))
      setLoading(false)
      return
    }

    setAmount('')
    setTransactionRef('')
    router.refresh()
  }

  const methods = ['CASH', 'BANK_TRANSFER', 'CLIQ', 'MOBILE_WALLET', 'CHECK']

  return (
    <div className="bg-green-50 border border-green-200 rounded-xl p-5">
      <h2 className="font-semibold text-green-800 mb-4">
        {t('payment.recordPayment')}
      </h2>

      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">{error}</div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {locale === 'ar' ? 'القسط' : 'Installment'}
            </label>
            <select
              value={installmentId}
              onChange={(e) => {
                setInstallmentId(e.target.value)
                const inst = installments.find((i) => i.id === e.target.value)
                if (inst) setAmount(inst.totalDue.toFixed(3))
              }}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
            >
              {installments.map((inst) => (
                <option key={inst.id} value={inst.id}>
                  #{inst.installmentNumber} — {formatJOD(inst.totalDue, locale)} — {formatDate(new Date(inst.dueDate), locale)}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {t('payment.amount')} (د.أ)
            </label>
            <input
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              required
              step="0.001"
              min="0.001"
              dir="ltr"
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {locale === 'ar' ? 'طريقة الدفع' : 'Payment Method'}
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
              value={transactionRef}
              onChange={(e) => setTransactionRef(e.target.value)}
              dir="ltr"
              placeholder={method === 'CLIQ' ? 'CLIQ ref...' : ''}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-green-600 text-white rounded-lg py-2.5 font-medium hover:bg-green-700 transition disabled:opacity-50"
        >
          {loading ? t('common.loading') : t('payment.recordPayment')}
        </button>
      </form>
    </div>
  )
}
