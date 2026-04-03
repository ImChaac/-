'use client'

import { useState } from 'react'
import { useTranslations } from 'next-intl'
import { useRouter } from 'next/navigation'
import { calculateMurabahaSchedule, calculateAmortizationSchedule, formatJOD } from '@hawsh/shared'

interface Product {
  id: string
  nameAr: string
  nameEn: string | null
  loanType: string
  minAmount: number
  maxAmount: number
  minTermMonths: number
  maxTermMonths: number
  profitRate: number
  annualInterestRate?: number
  requiresAssetDetails: boolean
}

interface Props {
  products: Product[]
  locale: 'ar' | 'en'
}

export function LoanApplicationForm({ products, locale }: Props) {
  const t = useTranslations()
  const router = useRouter()

  const [selectedProductId, setSelectedProductId] = useState('')
  const [amount, setAmount] = useState('')
  const [term, setTerm] = useState('')
  const [purposeAr, setPurposeAr] = useState('')
  const [assetDescription, setAssetDescription] = useState('')
  const [assetCostPrice, setAssetCostPrice] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const selectedProduct = products.find((p) => p.id === selectedProductId)

  const calculator = (() => {
    if (!selectedProduct || !amount || !term) return null
    const amt = parseFloat(amount)
    const termNum = parseInt(term)
    if (isNaN(amt) || isNaN(termNum) || amt <= 0 || termNum <= 0) return null

    if (selectedProduct.loanType !== 'CONVENTIONAL') {
      return calculateMurabahaSchedule(amt, selectedProduct.profitRate, termNum)
    } else {
      return calculateAmortizationSchedule(
        amt,
        selectedProduct.annualInterestRate ?? selectedProduct.profitRate,
        termNum
      )
    }
  })()

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!selectedProduct) {
      setError(locale === 'ar' ? 'يرجى اختيار المنتج' : 'Please select a product')
      return
    }
    setLoading(true)
    setError('')

    // Create draft application
    const createRes = await fetch('/api/v1/applications', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        productId: selectedProductId,
        requestedAmount: parseFloat(amount),
        requestedTermMonths: parseInt(term),
        purposeAr,
        assetDescription: assetDescription || undefined,
        assetCostPrice: assetCostPrice ? parseFloat(assetCostPrice) : undefined,
      }),
    })

    if (!createRes.ok) {
      const data = await createRes.json()
      setError(data.error ?? t('errors.serverError'))
      setLoading(false)
      return
    }

    const { data: application } = await createRes.json()

    // Auto-submit the application
    await fetch(`/api/v1/applications/${application.id}/submit`, { method: 'POST' })

    router.push(`/${locale}/applications/${application.id}`)
    router.refresh()
  }

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6">
      <h2 className="font-semibold text-gray-800 mb-5">
        {locale === 'ar' ? 'تفاصيل الطلب' : 'Application Details'}
      </h2>

      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Product selector */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            {locale === 'ar' ? 'المنتج' : 'Product'}
          </label>
          <select
            value={selectedProductId}
            onChange={(e) => setSelectedProductId(e.target.value)}
            required
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
          >
            <option value="">{locale === 'ar' ? 'اختر المنتج' : 'Select product'}</option>
            {products.map((p) => (
              <option key={p.id} value={p.id}>
                {locale === 'ar' ? p.nameAr : (p.nameEn ?? p.nameAr)}
              </option>
            ))}
          </select>
        </div>

        {/* Amount and term */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {t('loan.amount')} (د.أ)
            </label>
            <input
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              required
              min={selectedProduct?.minAmount ?? 0}
              max={selectedProduct?.maxAmount}
              step="0.001"
              dir="ltr"
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
            {selectedProduct && (
              <p className="text-xs text-gray-400 mt-1">
                {formatJOD(selectedProduct.minAmount, locale)} -{' '}
                {formatJOD(selectedProduct.maxAmount, locale)}
              </p>
            )}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {t('loan.term')} ({t('common.months')})
            </label>
            <input
              type="number"
              value={term}
              onChange={(e) => setTerm(e.target.value)}
              required
              min={selectedProduct?.minTermMonths ?? 1}
              max={selectedProduct?.maxTermMonths}
              dir="ltr"
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
            {selectedProduct && (
              <p className="text-xs text-gray-400 mt-1">
                {selectedProduct.minTermMonths} - {selectedProduct.maxTermMonths}{' '}
                {t('common.months')}
              </p>
            )}
          </div>
        </div>

        {/* Purpose */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            {t('loan.purpose')}
          </label>
          <textarea
            value={purposeAr}
            onChange={(e) => setPurposeAr(e.target.value)}
            required
            rows={3}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none resize-none"
          />
        </div>

        {/* Asset details for Murabaha */}
        {selectedProduct?.requiresAssetDetails && (
          <div className="bg-emerald-50 border border-emerald-100 rounded-lg p-4 space-y-4">
            <p className="text-sm font-medium text-emerald-800">
              {locale === 'ar' ? 'تفاصيل الأصل (مطلوب للمرابحة)' : 'Asset Details (required for Murabaha)'}
            </p>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                {locale === 'ar' ? 'وصف الأصل' : 'Asset Description'}
              </label>
              <input
                type="text"
                value={assetDescription}
                onChange={(e) => setAssetDescription(e.target.value)}
                required={selectedProduct.requiresAssetDetails}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                {locale === 'ar' ? 'سعر التكلفة (د.أ)' : 'Cost Price (JOD)'}
              </label>
              <input
                type="number"
                value={assetCostPrice}
                onChange={(e) => setAssetCostPrice(e.target.value)}
                required={selectedProduct.requiresAssetDetails}
                step="0.001"
                dir="ltr"
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
            </div>
          </div>
        )}

        {/* Calculator preview */}
        {calculator && (
          <div className="bg-gray-50 rounded-lg p-4">
            <p className="text-sm font-medium text-gray-700 mb-3">
              {locale === 'ar' ? 'ملخص التمويل' : 'Financing Summary'}
            </p>
            <div className="grid grid-cols-3 gap-3 text-center">
              <div>
                <p className="text-xs text-gray-400">{t('loan.monthlyInstallment')}</p>
                <p className="text-base font-bold text-blue-700 mt-0.5">
                  {formatJOD(calculator.monthlyInstallment, locale)}
                </p>
              </div>
              <div>
                <p className="text-xs text-gray-400">
                  {selectedProduct?.loanType !== 'CONVENTIONAL'
                    ? t('loan.profitAmount')
                    : locale === 'ar' ? 'إجمالي الفائدة' : 'Total Interest'}
                </p>
                <p className="text-base font-bold text-gray-700 mt-0.5">
                  {formatJOD(
                    selectedProduct?.loanType !== 'CONVENTIONAL'
                      ? (calculator as any).profitAmount
                      : (calculator as any).totalInterest,
                    locale
                  )}
                </p>
              </div>
              <div>
                <p className="text-xs text-gray-400">{t('loan.totalRepayable')}</p>
                <p className="text-base font-bold text-gray-700 mt-0.5">
                  {formatJOD(calculator.totalRepayable, locale)}
                </p>
              </div>
            </div>
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-blue-700 text-white rounded-lg py-2.5 font-medium hover:bg-blue-800 transition disabled:opacity-50"
        >
          {loading ? t('common.loading') : t('common.submit')}
        </button>
      </form>
    </div>
  )
}
