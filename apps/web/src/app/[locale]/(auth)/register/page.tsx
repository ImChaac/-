'use client'

import { useState } from 'react'
import { useTranslations } from 'next-intl'
import { useRouter, useParams } from 'next/navigation'
import { Link } from '@/i18n/navigation'

export default function RegisterPage() {
  const t = useTranslations()
  const router = useRouter()
  const { locale } = useParams<{ locale: string }>()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [step, setStep] = useState(1)

  const [form, setForm] = useState({
    nameAr: '',
    nameEn: '',
    email: '',
    phone: '',
    nationalId: '',
    password: '',
    confirmPassword: '',
    governorate: '',
    employmentStatus: '',
    monthlyIncome: '',
  })

  function update(field: string, value: string) {
    setForm((f) => ({ ...f, [field]: value }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (form.password !== form.confirmPassword) {
      setError(t('errors.passwordMismatch'))
      return
    }
    setLoading(true)
    setError('')

    const res = await fetch('/api/v1/users/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    })

    if (!res.ok) {
      const data = await res.json()
      setError(data.error ?? t('errors.serverError'))
      setLoading(false)
      return
    }

    router.push(`/${locale}/login`)
  }

  const jordanGovernorates = [
    'عمّان', 'إربد', 'الزرقاء', 'البلقاء', 'مادبا', 'الكرك', 'الطفيلة',
    'معان', 'العقبة', 'جرش', 'عجلون', 'المفرق',
  ]

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4 py-8">
      <div className="w-full max-w-lg bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
        <div className="text-center mb-6">
          <h1 className="text-3xl font-bold text-blue-700">حوش</h1>
          <h2 className="text-lg font-semibold text-gray-800 mt-2">{t('auth.signUp')}</h2>
        </div>

        {/* Step indicator */}
        <div className="flex gap-2 mb-6">
          {[1, 2].map((s) => (
            <div
              key={s}
              className={`flex-1 h-1.5 rounded-full ${s <= step ? 'bg-blue-700' : 'bg-gray-200'}`}
            />
          ))}
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={step === 1 ? (e) => { e.preventDefault(); setStep(2) } : handleSubmit}>
          {step === 1 && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">{t('auth.nameAr')}</label>
                  <input
                    type="text"
                    value={form.nameAr}
                    onChange={(e) => update('nameAr', e.target.value)}
                    required
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">{t('auth.nameEn')}</label>
                  <input
                    type="text"
                    value={form.nameEn}
                    onChange={(e) => update('nameEn', e.target.value)}
                    dir="ltr"
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{t('auth.email')}</label>
                <input type="email" value={form.email} onChange={(e) => update('email', e.target.value)} required dir="ltr"
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{t('auth.phone')}</label>
                <input type="tel" value={form.phone} onChange={(e) => update('phone', e.target.value)} dir="ltr" placeholder="+96279..."
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{t('auth.nationalId')}</label>
                <input type="text" value={form.nationalId} onChange={(e) => update('nationalId', e.target.value)} dir="ltr"
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">{t('auth.password')}</label>
                  <input type="password" value={form.password} onChange={(e) => update('password', e.target.value)} required dir="ltr"
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">{t('auth.confirmPassword')}</label>
                  <input type="password" value={form.confirmPassword} onChange={(e) => update('confirmPassword', e.target.value)} required dir="ltr"
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" />
                </div>
              </div>

              <button type="submit" className="w-full bg-blue-700 text-white rounded-lg py-2.5 font-medium hover:bg-blue-800 transition">
                {t('common.next')}
              </button>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">المحافظة</label>
                <select value={form.governorate} onChange={(e) => update('governorate', e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm">
                  <option value="">اختر المحافظة</option>
                  {jordanGovernorates.map((g) => <option key={g} value={g}>{g}</option>)}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">الحالة الوظيفية</label>
                <select value={form.employmentStatus} onChange={(e) => update('employmentStatus', e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm">
                  <option value="">اختر الحالة</option>
                  <option value="employed">موظف</option>
                  <option value="self_employed">عمل حر</option>
                  <option value="business_owner">صاحب عمل</option>
                  <option value="unemployed">غير موظف</option>
                  <option value="retired">متقاعد</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">الدخل الشهري (د.أ)</label>
                <input type="number" value={form.monthlyIncome} onChange={(e) => update('monthlyIncome', e.target.value)}
                  dir="ltr" min="0" step="0.001"
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" />
              </div>

              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setStep(1)}
                  className="flex-1 border border-gray-300 text-gray-700 rounded-lg py-2.5 font-medium hover:bg-gray-50 transition">
                  {t('common.back')}
                </button>
                <button type="submit" disabled={loading}
                  className="flex-1 bg-blue-700 text-white rounded-lg py-2.5 font-medium hover:bg-blue-800 transition disabled:opacity-50">
                  {loading ? t('common.loading') : t('auth.signUp')}
                </button>
              </div>
            </div>
          )}
        </form>

        <p className="text-center text-sm text-gray-600 mt-4">
          {t('auth.hasAccount')}{' '}
          <Link href="/login" className="text-blue-600 font-medium hover:underline">
            {t('auth.signIn')}
          </Link>
        </p>
      </div>
    </div>
  )
}
