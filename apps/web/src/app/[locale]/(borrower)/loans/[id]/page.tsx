import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { notFound } from 'next/navigation'
import { getLocale, getTranslations } from 'next-intl/server'
import { formatJOD, formatDate, formatDualDate, formatPercent, isOverdue, daysPastDue } from '@hawsh/shared'
import { StatusBadge } from '@/components/shared/StatusBadge'
import { Link } from '@/i18n/navigation'

export default async function LoanDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const session = await auth()
  const userId = session!.user!.id as string
  const t = await getTranslations()
  const locale = (await getLocale()) as 'ar' | 'en'

  const loan = await db.loan.findUnique({
    where: { id },
    include: {
      product: true,
      application: { select: { applicationNo: true, purposeAr: true, purposeEn: true } },
      repaymentSchedule: { orderBy: { installmentNumber: 'asc' } },
      payments: { orderBy: { createdAt: 'desc' }, take: 5 },
    },
  })

  if (!loan || loan.borrowerId !== userId) notFound()

  const progress = Number(loan.totalPaid) / Number(loan.totalRepayable)
  const isIslamic = loan.product.loanType !== 'CONVENTIONAL'

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <Link href="/loans" className="text-sm text-blue-600 hover:underline mb-2 inline-block">
            ← {t('nav.loans')}
          </Link>
          <h1 className="text-2xl font-bold text-gray-900">{loan.loanNo}</h1>
          <p className="text-gray-500 text-sm mt-0.5">
            {locale === 'ar' ? loan.product.nameAr : (loan.product.nameEn ?? loan.product.nameAr)}
          </p>
        </div>
        <StatusBadge status={loan.status} type="loan" label={t(`loan.loanStatus.${loan.status}`)} />
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: t('loan.principalAmount'), value: formatJOD(Number(loan.principalAmount), locale) },
          {
            label: isIslamic ? t('loan.profitAmount') : locale === 'ar' ? 'إجمالي الفائدة' : 'Total Interest',
            value: formatJOD(Number(loan.profitAmount), locale),
          },
          { label: t('loan.totalRepayable'), value: formatJOD(Number(loan.totalRepayable), locale) },
          {
            label: isIslamic ? t('loan.profitRate') : t('loan.interestRate'),
            value: formatPercent(Number(loan.appliedRate), locale),
          },
        ].map((item) => (
          <div key={item.label} className="bg-white rounded-xl border border-gray-200 p-4">
            <p className="text-xs text-gray-400">{item.label}</p>
            <p className="text-base font-bold text-gray-900 mt-0.5">{item.value}</p>
          </div>
        ))}
      </div>

      {/* Progress */}
      <div className="bg-white rounded-xl border border-gray-200 p-5">
        <div className="flex justify-between text-sm mb-2">
          <span className="text-gray-500">{locale === 'ar' ? 'المدفوع' : 'Paid'}: <strong>{formatJOD(Number(loan.totalPaid), locale)}</strong></span>
          <span className="text-gray-500">{locale === 'ar' ? 'المتبقي' : 'Remaining'}: <strong>{formatJOD(Number(loan.remainingBalance), locale)}</strong></span>
        </div>
        <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
          <div
            className="h-full bg-blue-600 rounded-full"
            style={{ width: `${Math.min(100, progress * 100).toFixed(1)}%` }}
          />
        </div>
        <p className="text-xs text-gray-400 mt-1.5 text-center">
          {(progress * 100).toFixed(1)}% {locale === 'ar' ? 'مكتمل' : 'complete'}
        </p>
      </div>

      {/* Repayment schedule */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-100">
          <h2 className="font-semibold text-gray-800">
            {locale === 'ar' ? 'جدول السداد' : 'Repayment Schedule'}
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 text-gray-500 text-xs">
                <th className="px-4 py-3 text-start font-medium">#</th>
                <th className="px-4 py-3 text-start font-medium">{t('common.dueDate')}</th>
                <th className="px-4 py-3 text-end font-medium">{t('loan.principalAmount')}</th>
                <th className="px-4 py-3 text-end font-medium">{isIslamic ? t('loan.profitAmount') : locale === 'ar' ? 'الفائدة' : 'Interest'}</th>
                <th className="px-4 py-3 text-end font-medium">{locale === 'ar' ? 'الإجمالي' : 'Total'}</th>
                <th className="px-4 py-3 text-center font-medium">{t('loan.status')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {loan.repaymentSchedule.map((inst) => {
                const overdue = isOverdue(new Date(inst.dueDate)) && inst.status !== 'PAID'
                const dpd = overdue ? daysPastDue(new Date(inst.dueDate)) : 0
                return (
                  <tr
                    key={inst.id}
                    className={`${
                      inst.status === 'PAID'
                        ? 'bg-green-50/30'
                        : inst.status === 'OVERDUE'
                        ? 'bg-red-50/30'
                        : ''
                    }`}
                  >
                    <td className="px-4 py-3 text-gray-500">{inst.installmentNumber}</td>
                    <td className="px-4 py-3">
                      <div>
                        <p>{formatDate(new Date(inst.dueDate), locale)}</p>
                        {overdue && dpd > 0 && (
                          <p className="text-xs text-red-500">{dpd} {locale === 'ar' ? 'يوم تأخر' : 'days past due'}</p>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-end">{formatJOD(Number(inst.principalAmount), locale)}</td>
                    <td className="px-4 py-3 text-end">{formatJOD(Number(inst.profitAmount), locale)}</td>
                    <td className="px-4 py-3 text-end font-semibold">{formatJOD(Number(inst.totalDue), locale)}</td>
                    <td className="px-4 py-3 text-center">
                      <StatusBadge
                        status={inst.status}
                        type="installment"
                        label={t(`loan.installmentStatus.${inst.status}`)}
                      />
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Recent payments */}
      {loan.payments.length > 0 && (
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <h2 className="font-semibold text-gray-800 mb-4">
            {locale === 'ar' ? 'المدفوعات الأخيرة' : 'Recent Payments'}
          </h2>
          <div className="space-y-3">
            {loan.payments.map((payment) => (
              <div key={payment.id} className="flex items-center justify-between text-sm">
                <div>
                  <p className="font-medium text-gray-900">{payment.paymentRef}</p>
                  <p className="text-xs text-gray-400">{formatDate(new Date(payment.createdAt), locale)}</p>
                </div>
                <p className="font-semibold text-green-700">{formatJOD(Number(payment.amount), locale)}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
