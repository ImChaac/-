import { db } from '@/lib/db'
import { getLocale, getTranslations } from 'next-intl/server'
import { formatJOD, formatPercent } from '@hawsh/shared'
import { LoanApplicationForm } from '@/components/forms/LoanApplicationForm'

export default async function ApplyPage() {
  const t = await getTranslations()
  const locale = (await getLocale()) as 'ar' | 'en'

  const products = await db.loanProduct.findMany({
    where: { isActive: true },
    orderBy: { loanType: 'asc' },
  })

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">{t('loan.apply')}</h1>
        <p className="text-gray-500 text-sm mt-1">
          {locale === 'ar'
            ? 'اختر المنتج المناسب لك وابدأ طلبك'
            : 'Choose the right product for you and start your application'}
        </p>
      </div>

      {/* Product Cards */}
      <div className="space-y-4">
        {/* Islamic Products */}
        {products.filter((p) => p.loanType !== 'CONVENTIONAL').length > 0 && (
          <div>
            <h2 className="text-sm font-medium text-gray-500 uppercase tracking-wider mb-3 flex items-center gap-2">
              <span className="w-6 h-0.5 bg-emerald-400 inline-block" />
              {locale === 'ar' ? 'منتجات إسلامية (مرابحة)' : 'Islamic Products (Murabaha)'}
            </h2>
            <div className="grid gap-3">
              {products
                .filter((p) => p.loanType !== 'CONVENTIONAL')
                .map((product) => (
                  <div key={product.id} className="bg-white rounded-xl border border-emerald-100 p-5 hover:border-emerald-300 transition cursor-pointer">
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="font-semibold text-gray-900">
                          {locale === 'ar' ? product.nameAr : (product.nameEn ?? product.nameAr)}
                        </h3>
                        <p className="text-sm text-gray-500 mt-1">
                          {locale === 'ar' ? product.descriptionAr : (product.descriptionEn ?? product.descriptionAr)}
                        </p>
                      </div>
                      <span className="text-xs bg-emerald-50 text-emerald-700 px-2 py-1 rounded-full font-medium">
                        {t('loan.type.MURABAHA')}
                      </span>
                    </div>
                    <div className="grid grid-cols-3 gap-3 mt-4 text-center">
                      <div className="bg-gray-50 rounded-lg p-2">
                        <p className="text-xs text-gray-400">{t('loan.amount')}</p>
                        <p className="text-sm font-semibold text-gray-700 mt-0.5">
                          {formatJOD(Number(product.minAmount), locale)} - {formatJOD(Number(product.maxAmount), locale)}
                        </p>
                      </div>
                      <div className="bg-gray-50 rounded-lg p-2">
                        <p className="text-xs text-gray-400">{t('loan.term')}</p>
                        <p className="text-sm font-semibold text-gray-700 mt-0.5">
                          {product.minTermMonths} - {product.maxTermMonths} {t('common.months')}
                        </p>
                      </div>
                      <div className="bg-gray-50 rounded-lg p-2">
                        <p className="text-xs text-gray-400">{t('loan.profitRate')}</p>
                        <p className="text-sm font-semibold text-emerald-700 mt-0.5">
                          {formatPercent(Number(product.profitRate), locale)}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        )}

        {/* Conventional Products */}
        {products.filter((p) => p.loanType === 'CONVENTIONAL').length > 0 && (
          <div>
            <h2 className="text-sm font-medium text-gray-500 uppercase tracking-wider mb-3 flex items-center gap-2">
              <span className="w-6 h-0.5 bg-blue-400 inline-block" />
              {locale === 'ar' ? 'قروض تقليدية' : 'Conventional Loans'}
            </h2>
            <div className="grid gap-3">
              {products
                .filter((p) => p.loanType === 'CONVENTIONAL')
                .map((product) => (
                  <div key={product.id} className="bg-white rounded-xl border border-blue-100 p-5 hover:border-blue-300 transition cursor-pointer">
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="font-semibold text-gray-900">
                          {locale === 'ar' ? product.nameAr : (product.nameEn ?? product.nameAr)}
                        </h3>
                        <p className="text-sm text-gray-500 mt-1">
                          {locale === 'ar' ? product.descriptionAr : (product.descriptionEn ?? product.descriptionAr)}
                        </p>
                      </div>
                      <span className="text-xs bg-blue-50 text-blue-700 px-2 py-1 rounded-full font-medium">
                        {t('loan.type.CONVENTIONAL')}
                      </span>
                    </div>
                    <div className="grid grid-cols-3 gap-3 mt-4 text-center">
                      <div className="bg-gray-50 rounded-lg p-2">
                        <p className="text-xs text-gray-400">{t('loan.amount')}</p>
                        <p className="text-sm font-semibold text-gray-700 mt-0.5">
                          {formatJOD(Number(product.minAmount), locale)} - {formatJOD(Number(product.maxAmount), locale)}
                        </p>
                      </div>
                      <div className="bg-gray-50 rounded-lg p-2">
                        <p className="text-xs text-gray-400">{t('loan.term')}</p>
                        <p className="text-sm font-semibold text-gray-700 mt-0.5">
                          {product.minTermMonths} - {product.maxTermMonths} {t('common.months')}
                        </p>
                      </div>
                      <div className="bg-gray-50 rounded-lg p-2">
                        <p className="text-xs text-gray-400">{t('loan.interestRate')}</p>
                        <p className="text-sm font-semibold text-blue-700 mt-0.5">
                          {formatPercent(Number(product.annualInterestRate ?? product.profitRate), locale)}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        )}
      </div>

      {/* Application Form */}
      <LoanApplicationForm products={products.map(p => ({
        id: p.id,
        nameAr: p.nameAr,
        nameEn: p.nameEn,
        loanType: p.loanType,
        minAmount: Number(p.minAmount),
        maxAmount: Number(p.maxAmount),
        minTermMonths: p.minTermMonths,
        maxTermMonths: p.maxTermMonths,
        profitRate: Number(p.profitRate),
        annualInterestRate: p.annualInterestRate ? Number(p.annualInterestRate) : undefined,
        requiresAssetDetails: p.requiresAssetDetails,
      }))} locale={locale} />
    </div>
  )
}
