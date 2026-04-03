import { db } from '@/lib/db'
import { getLocale, getTranslations } from 'next-intl/server'
import { formatJOD, formatPercent } from '@hawsh/shared'

export default async function AdminProductsPage() {
  const t = await getTranslations()
  const locale = (await getLocale()) as 'ar' | 'en'

  const products = await db.loanProduct.findMany({ orderBy: { createdAt: 'asc' } })

  const typeColors: Record<string, string> = {
    MURABAHA: 'bg-emerald-100 text-emerald-700',
    IJARA: 'bg-teal-100 text-teal-700',
    CONVENTIONAL: 'bg-blue-100 text-blue-700',
  }

  return (
    <div className="max-w-5xl mx-auto space-y-5">
      <h1 className="text-2xl font-bold text-gray-900">{t('admin.products')}</h1>

      <div className="grid gap-4">
        {products.map((product) => (
          <div key={product.id} className="bg-white rounded-xl border border-gray-200 p-5">
            <div className="flex items-start justify-between mb-3">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <h3 className="font-semibold text-gray-900">
                    {locale === 'ar' ? product.nameAr : (product.nameEn ?? product.nameAr)}
                  </h3>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${typeColors[product.loanType] ?? 'bg-gray-100 text-gray-600'}`}>
                    {t(`loan.type.${product.loanType}`)}
                  </span>
                  <span className={`text-xs px-2 py-0.5 rounded-full ${product.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                    {product.isActive ? (locale === 'ar' ? 'نشط' : 'Active') : (locale === 'ar' ? 'غير نشط' : 'Inactive')}
                  </span>
                </div>
                <p className="text-sm text-gray-500">
                  {locale === 'ar' ? product.descriptionAr : (product.descriptionEn ?? product.descriptionAr)}
                </p>
              </div>
              <code className="text-xs text-gray-400 bg-gray-50 px-2 py-1 rounded">{product.code}</code>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div className="bg-gray-50 rounded-lg p-2.5">
                <p className="text-gray-400">{locale === 'ar' ? 'نطاق المبلغ' : 'Amount Range'}</p>
                <p className="font-semibold text-gray-700 mt-0.5">
                  {formatJOD(Number(product.minAmount), locale)} – {formatJOD(Number(product.maxAmount), locale)}
                </p>
              </div>
              <div className="bg-gray-50 rounded-lg p-2.5">
                <p className="text-gray-400">{locale === 'ar' ? 'نطاق المدة' : 'Term Range'}</p>
                <p className="font-semibold text-gray-700 mt-0.5">
                  {product.minTermMonths} – {product.maxTermMonths} {t('common.months')}
                </p>
              </div>
              <div className="bg-gray-50 rounded-lg p-2.5">
                <p className="text-gray-400">
                  {product.loanType !== 'CONVENTIONAL' ? t('loan.profitRate') : t('loan.interestRate')}
                </p>
                <p className="font-semibold text-gray-700 mt-0.5">
                  {formatPercent(Number(product.loanType !== 'CONVENTIONAL' ? product.profitRate : (product.annualInterestRate ?? product.profitRate)), locale)}
                </p>
              </div>
              <div className="bg-gray-50 rounded-lg p-2.5">
                <p className="text-gray-400">{locale === 'ar' ? 'رسوم المعالجة' : 'Processing Fee'}</p>
                <p className="font-semibold text-gray-700 mt-0.5">
                  {formatPercent(Number(product.processingFeeRate), locale)}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
