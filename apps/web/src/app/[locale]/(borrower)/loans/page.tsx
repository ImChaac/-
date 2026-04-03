import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { getLocale, getTranslations } from 'next-intl/server'
import { formatJOD, formatDate } from '@hawsh/shared'
import { StatusBadge } from '@/components/shared/StatusBadge'
import { Link } from '@/i18n/navigation'

export default async function LoansPage() {
  const session = await auth()
  const userId = session!.user!.id as string
  const t = await getTranslations()
  const locale = (await getLocale()) as 'ar' | 'en'

  const loans = await db.loan.findMany({
    where: { borrowerId: userId },
    include: { product: { select: { nameAr: true, nameEn: true, loanType: true } } },
    orderBy: { createdAt: 'desc' },
  })

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">{t('nav.loans')}</h1>

      {loans.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-200 p-10 text-center">
          <p className="text-gray-400">{t('common.noData')}</p>
        </div>
      ) : (
        <div className="space-y-3">
          {loans.map((loan) => {
            const progress = Number(loan.totalPaid) / Number(loan.totalRepayable)
            return (
              <Link
                key={loan.id}
                href={`/loans/${loan.id}` as any}
                className="block bg-white rounded-xl border border-gray-200 p-5 hover:border-blue-300 transition"
              >
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <p className="font-semibold text-gray-900">{loan.loanNo}</p>
                    <p className="text-xs text-gray-500 mt-0.5">
                      {locale === 'ar' ? loan.product.nameAr : (loan.product.nameEn ?? loan.product.nameAr)}
                    </p>
                  </div>
                  <StatusBadge status={loan.status} type="loan" label={t(`loan.loanStatus.${loan.status}`)} />
                </div>

                {/* Progress bar */}
                <div className="mb-3">
                  <div className="flex justify-between text-xs text-gray-400 mb-1">
                    <span>{locale === 'ar' ? 'المدفوع' : 'Paid'}: {formatJOD(Number(loan.totalPaid), locale)}</span>
                    <span>{locale === 'ar' ? 'المتبقي' : 'Remaining'}: {formatJOD(Number(loan.remainingBalance), locale)}</span>
                  </div>
                  <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-blue-600 rounded-full transition-all"
                      style={{ width: `${Math.min(100, progress * 100).toFixed(1)}%` }}
                    />
                  </div>
                </div>

                <div className="flex justify-between text-xs text-gray-500">
                  <span>{locale === 'ar' ? 'تاريخ الانتهاء' : 'Maturity'}:{' '}
                    {loan.maturityDate ? formatDate(new Date(loan.maturityDate), locale) : '-'}
                  </span>
                  <span>{locale === 'ar' ? 'عدد الأقساط' : 'Term'}: {loan.termMonths} {t('common.months')}</span>
                </div>
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}
