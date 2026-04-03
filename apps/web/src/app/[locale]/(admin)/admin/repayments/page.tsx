import { db } from '@/lib/db'
import { getLocale, getTranslations } from 'next-intl/server'
import { formatJOD, formatDate, daysPastDue } from '@hawsh/shared'
import { StatusBadge } from '@/components/shared/StatusBadge'
import { Link } from '@/i18n/navigation'

export default async function AdminRepaymentsPage({
  searchParams,
}: {
  searchParams: Promise<{ view?: string }>
}) {
  const { view } = await searchParams
  const t = await getTranslations()
  const locale = (await getLocale()) as 'ar' | 'en'

  const isOverdueView = view === 'overdue'

  const installments = await db.repaymentSchedule.findMany({
    where: isOverdueView
      ? { status: 'OVERDUE' }
      : { status: { in: ['PENDING', 'OVERDUE', 'PARTIALLY_PAID'] }, dueDate: { lte: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) } },
    include: {
      loan: {
        include: {
          borrower: { select: { nameAr: true, nameEn: true, phone: true } },
        },
      },
    },
    orderBy: { dueDate: 'asc' },
    take: 50,
  })

  return (
    <div className="max-w-5xl mx-auto space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">{t('admin.repayments')}</h1>
        <div className="flex gap-2">
          <Link
            href="/admin/repayments"
            className={`px-4 py-1.5 rounded-full text-xs font-medium border transition ${
              !isOverdueView ? 'bg-blue-700 text-white border-blue-700' : 'bg-white text-gray-600 border-gray-200'
            }`}
          >
            {locale === 'ar' ? 'القادمة (30 يوم)' : 'Upcoming (30d)'}
          </Link>
          <Link
            href="/admin/repayments?view=overdue"
            className={`px-4 py-1.5 rounded-full text-xs font-medium border transition ${
              isOverdueView ? 'bg-red-600 text-white border-red-600' : 'bg-white text-gray-600 border-gray-200 hover:border-red-300'
            }`}
          >
            {locale === 'ar' ? 'المتأخرة' : 'Overdue'}
          </Link>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        {installments.length === 0 ? (
          <div className="p-10 text-center text-gray-400">{t('common.noData')}</div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 text-gray-500 text-xs">
                <th className="px-4 py-3 text-start font-medium">{locale === 'ar' ? 'رقم القرض' : 'Loan #'}</th>
                <th className="px-4 py-3 text-start font-medium">{locale === 'ar' ? 'المقترض' : 'Borrower'}</th>
                <th className="px-4 py-3 text-center font-medium">{'#'}</th>
                <th className="px-4 py-3 text-start font-medium">{t('common.dueDate')}</th>
                <th className="px-4 py-3 text-end font-medium">{locale === 'ar' ? 'المطلوب' : 'Due'}</th>
                <th className="px-4 py-3 text-end font-medium">{locale === 'ar' ? 'المدفوع' : 'Paid'}</th>
                <th className="px-4 py-3 text-center font-medium">{t('loan.status')}</th>
                <th className="px-4 py-3 text-center font-medium">{t('common.actions')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {installments.map((inst) => {
                const dpd = daysPastDue(new Date(inst.dueDate))
                const overdue = dpd > 0 && !['PAID', 'WAIVED'].includes(inst.status)
                return (
                  <tr key={inst.id} className={overdue ? 'bg-red-50/30' : ''}>
                    <td className="px-4 py-3 text-blue-700 font-medium">{inst.loan.loanNo}</td>
                    <td className="px-4 py-3">
                      <p>{locale === 'ar' ? inst.loan.borrower.nameAr : (inst.loan.borrower.nameEn ?? inst.loan.borrower.nameAr)}</p>
                      <p className="text-xs text-gray-400">{inst.loan.borrower.phone}</p>
                    </td>
                    <td className="px-4 py-3 text-center text-gray-500">{inst.installmentNumber}</td>
                    <td className="px-4 py-3">
                      {formatDate(new Date(inst.dueDate), locale)}
                      {overdue && <span className="ms-2 text-xs font-medium text-red-600">+{dpd}d</span>}
                    </td>
                    <td className="px-4 py-3 text-end font-semibold">{formatJOD(Number(inst.totalDue), locale)}</td>
                    <td className="px-4 py-3 text-end">{formatJOD(Number(inst.paidAmount), locale)}</td>
                    <td className="px-4 py-3 text-center">
                      <StatusBadge status={inst.status} type="installment" label={t(`loan.installmentStatus.${inst.status}`)} />
                    </td>
                    <td className="px-4 py-3 text-center">
                      <Link
                        href={`/admin/loans/${inst.loanId}` as any}
                        className="text-blue-600 hover:underline text-xs font-medium"
                      >
                        {locale === 'ar' ? 'تسجيل دفعة' : 'Record payment'}
                      </Link>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
