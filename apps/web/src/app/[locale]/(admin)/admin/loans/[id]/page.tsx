import { db } from '@/lib/db'
import { notFound } from 'next/navigation'
import { getLocale, getTranslations } from 'next-intl/server'
import { formatJOD, formatDate, formatPercent, isOverdue, daysPastDue } from '@hawsh/shared'
import { StatusBadge } from '@/components/shared/StatusBadge'
import { Link } from '@/i18n/navigation'
import { DisburseForm } from '@/components/forms/DisburseForm'
import { RecordPaymentForm } from '@/components/forms/RecordPaymentForm'

export default async function AdminLoanDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const t = await getTranslations()
  const locale = (await getLocale()) as 'ar' | 'en'

  const loan = await db.loan.findUnique({
    where: { id },
    include: {
      borrower: { select: { id: true, nameAr: true, nameEn: true, email: true, phone: true } },
      product: true,
      application: { select: { applicationNo: true, purposeAr: true } },
      repaymentSchedule: { orderBy: { installmentNumber: 'asc' } },
      payments: { orderBy: { createdAt: 'desc' }, take: 20 },
    },
  })

  if (!loan) notFound()

  const isIslamic = loan.product.loanType !== 'CONVENTIONAL'
  const progress = Number(loan.totalRepayable) > 0
    ? Number(loan.totalPaid) / Number(loan.totalRepayable)
    : 0

  const nextInstallment = loan.repaymentSchedule.find(
    (i) => !['PAID', 'WAIVED'].includes(i.status)
  )

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <Link href="/admin/loans" className="text-sm text-blue-600 hover:underline mb-2 inline-block">
            ← {t('admin.loans')}
          </Link>
          <h1 className="text-2xl font-bold text-gray-900">{loan.loanNo}</h1>
          <p className="text-gray-500 text-sm mt-0.5">
            {locale === 'ar' ? loan.borrower.nameAr : (loan.borrower.nameEn ?? loan.borrower.nameAr)}
            {' · '}
            {locale === 'ar' ? loan.product.nameAr : (loan.product.nameEn ?? loan.product.nameAr)}
          </p>
        </div>
        <StatusBadge status={loan.status} type="loan" label={t(`loan.loanStatus.${loan.status}`)} />
      </div>

      {/* KPI row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: t('loan.principalAmount'), value: formatJOD(Number(loan.principalAmount), locale) },
          { label: isIslamic ? t('loan.profitAmount') : (locale === 'ar' ? 'إجمالي الفائدة' : 'Total Interest'), value: formatJOD(Number(loan.profitAmount), locale) },
          { label: t('loan.totalRepayable'), value: formatJOD(Number(loan.totalRepayable), locale) },
          { label: locale === 'ar' ? 'المتبقي' : 'Remaining', value: formatJOD(Number(loan.remainingBalance), locale) },
        ].map((item) => (
          <div key={item.label} className="bg-white rounded-xl border border-gray-200 p-4">
            <p className="text-xs text-gray-400">{item.label}</p>
            <p className="text-base font-bold text-gray-900 mt-0.5">{item.value}</p>
          </div>
        ))}
      </div>

      {/* Progress */}
      {loan.status !== 'PENDING_DISBURSEMENT' && (
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <div className="flex justify-between text-sm mb-2">
            <span className="text-gray-500">{locale === 'ar' ? 'المدفوع' : 'Paid'}: <strong>{formatJOD(Number(loan.totalPaid), locale)}</strong></span>
            {nextInstallment && (
              <span className={`text-sm ${isOverdue(new Date(nextInstallment.dueDate)) ? 'text-red-600' : 'text-gray-500'}`}>
                {locale === 'ar' ? 'القسط القادم' : 'Next due'}: {formatJOD(Number(nextInstallment.totalDue), locale)} — {formatDate(new Date(nextInstallment.dueDate), locale)}
              </span>
            )}
          </div>
          <div className="h-2.5 bg-gray-100 rounded-full overflow-hidden">
            <div className="h-full bg-blue-600 rounded-full" style={{ width: `${Math.min(100, progress * 100).toFixed(1)}%` }} />
          </div>
        </div>
      )}

      {/* Disburse form */}
      {loan.status === 'PENDING_DISBURSEMENT' && (
        <DisburseForm loanId={id} locale={locale} />
      )}

      {/* Record payment */}
      {['ACTIVE', 'PARTIALLY_PAID'].includes(loan.status) && (
        <RecordPaymentForm
          loanId={id}
          installments={loan.repaymentSchedule
            .filter((i) => !['PAID', 'WAIVED'].includes(i.status))
            .map((i) => ({ id: i.id, installmentNumber: i.installmentNumber, totalDue: Number(i.totalDue), dueDate: i.dueDate.toISOString() }))}
          locale={locale}
        />
      )}

      {/* Repayment schedule */}
      {loan.repaymentSchedule.length > 0 && (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-100">
            <h2 className="font-semibold text-gray-800">{locale === 'ar' ? 'جدول السداد' : 'Repayment Schedule'}</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 text-gray-500 text-xs">
                  <th className="px-4 py-3 text-start font-medium">#</th>
                  <th className="px-4 py-3 text-start font-medium">{t('common.dueDate')}</th>
                  <th className="px-4 py-3 text-end font-medium">{locale === 'ar' ? 'الإجمالي' : 'Total Due'}</th>
                  <th className="px-4 py-3 text-end font-medium">{locale === 'ar' ? 'المدفوع' : 'Paid'}</th>
                  <th className="px-4 py-3 text-center font-medium">{t('loan.status')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {loan.repaymentSchedule.map((inst) => {
                  const overdue = isOverdue(new Date(inst.dueDate)) && !['PAID', 'WAIVED'].includes(inst.status)
                  return (
                    <tr key={inst.id} className={overdue ? 'bg-red-50/30' : inst.status === 'PAID' ? 'bg-green-50/30' : ''}>
                      <td className="px-4 py-3 text-gray-500">{inst.installmentNumber}</td>
                      <td className="px-4 py-3">
                        {formatDate(new Date(inst.dueDate), locale)}
                        {overdue && (
                          <span className="ms-2 text-xs text-red-500">
                            +{daysPastDue(new Date(inst.dueDate))}d
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-end font-semibold">{formatJOD(Number(inst.totalDue), locale)}</td>
                      <td className="px-4 py-3 text-end">{formatJOD(Number(inst.paidAmount), locale)}</td>
                      <td className="px-4 py-3 text-center">
                        <StatusBadge status={inst.status} type="installment" label={t(`loan.installmentStatus.${inst.status}`)} />
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Payment history */}
      {loan.payments.length > 0 && (
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <h2 className="font-semibold text-gray-800 mb-4">{locale === 'ar' ? 'سجل المدفوعات' : 'Payment History'}</h2>
          <div className="space-y-3">
            {loan.payments.map((p) => (
              <div key={p.id} className="flex items-center justify-between text-sm">
                <div>
                  <p className="font-medium text-gray-900">{p.paymentRef}</p>
                  <p className="text-xs text-gray-400">{p.method} · {formatDate(new Date(p.createdAt), locale)}</p>
                  {p.transactionRef && <p className="text-xs text-gray-400">{p.transactionRef}</p>}
                </div>
                <p className="font-semibold text-green-700">{formatJOD(Number(p.amount), locale)}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
