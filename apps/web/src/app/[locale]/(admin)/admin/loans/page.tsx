import { db } from '@/lib/db'
import { getLocale, getTranslations } from 'next-intl/server'
import { formatJOD, formatDate } from '@hawsh/shared'
import { StatusBadge } from '@/components/shared/StatusBadge'
import { Link } from '@/i18n/navigation'

export default async function AdminLoansPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>
}) {
  const { status } = await searchParams
  const t = await getTranslations()
  const locale = (await getLocale()) as 'ar' | 'en'

  const where: any = status ? { status } : {}

  const loans = await db.loan.findMany({
    where,
    include: {
      borrower: { select: { nameAr: true, nameEn: true, phone: true } },
      product: { select: { nameAr: true, nameEn: true, loanType: true } },
    },
    orderBy: { createdAt: 'desc' },
    take: 50,
  })

  const statuses = ['', 'PENDING_DISBURSEMENT', 'ACTIVE', 'PARTIALLY_PAID', 'FULLY_PAID', 'DEFAULTED']

  return (
    <div className="max-w-6xl mx-auto space-y-5">
      <h1 className="text-2xl font-bold text-gray-900">{t('admin.loans')}</h1>

      <div className="flex gap-2 flex-wrap">
        {statuses.map((s) => (
          <Link
            key={s}
            href={s ? (`/admin/loans?status=${s}` as any) : '/admin/loans'}
            className={`px-3 py-1.5 rounded-full text-xs font-medium border transition ${
              status === s || (!status && !s)
                ? 'bg-blue-700 text-white border-blue-700'
                : 'bg-white text-gray-600 border-gray-200 hover:border-blue-300'
            }`}
          >
            {s ? t(`loan.loanStatus.${s}`) : (locale === 'ar' ? 'الكل' : 'All')}
          </Link>
        ))}
      </div>

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        {loans.length === 0 ? (
          <div className="p-10 text-center text-gray-400">{t('common.noData')}</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 text-gray-500 text-xs">
                  <th className="px-4 py-3 text-start font-medium">{locale === 'ar' ? 'رقم القرض' : 'Loan #'}</th>
                  <th className="px-4 py-3 text-start font-medium">{locale === 'ar' ? 'المقترض' : 'Borrower'}</th>
                  <th className="px-4 py-3 text-start font-medium">{locale === 'ar' ? 'المنتج' : 'Product'}</th>
                  <th className="px-4 py-3 text-end font-medium">{locale === 'ar' ? 'المبلغ' : 'Amount'}</th>
                  <th className="px-4 py-3 text-end font-medium">{locale === 'ar' ? 'المتبقي' : 'Remaining'}</th>
                  <th className="px-4 py-3 text-center font-medium">{t('loan.status')}</th>
                  <th className="px-4 py-3 text-start font-medium">{locale === 'ar' ? 'الاستحقاق' : 'Maturity'}</th>
                  <th className="px-4 py-3 text-center font-medium">{t('common.actions')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {loans.map((loan) => (
                  <tr key={loan.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 font-medium text-blue-700">{loan.loanNo}</td>
                    <td className="px-4 py-3">
                      <p>{locale === 'ar' ? loan.borrower.nameAr : (loan.borrower.nameEn ?? loan.borrower.nameAr)}</p>
                      <p className="text-xs text-gray-400">{loan.borrower.phone}</p>
                    </td>
                    <td className="px-4 py-3 text-gray-600 text-xs">
                      {locale === 'ar' ? loan.product.nameAr : (loan.product.nameEn ?? loan.product.nameAr)}
                    </td>
                    <td className="px-4 py-3 text-end font-semibold">{formatJOD(Number(loan.principalAmount), locale)}</td>
                    <td className="px-4 py-3 text-end">{formatJOD(Number(loan.remainingBalance), locale)}</td>
                    <td className="px-4 py-3 text-center">
                      <StatusBadge status={loan.status} type="loan" label={t(`loan.loanStatus.${loan.status}`)} />
                    </td>
                    <td className="px-4 py-3 text-xs text-gray-500">
                      {loan.maturityDate ? formatDate(new Date(loan.maturityDate), locale) : '-'}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <Link href={`/admin/loans/${loan.id}` as any} className="text-blue-600 hover:underline text-xs font-medium">
                        {t('common.view')}
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
