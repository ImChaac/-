import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { notFound } from 'next/navigation'
import { getLocale, getTranslations } from 'next-intl/server'
import { formatJOD, formatDate, formatDualDate } from '@hawsh/shared'
import { StatusBadge } from '@/components/shared/StatusBadge'
import { Link } from '@/i18n/navigation'

const statusOrder = [
  'DRAFT',
  'SUBMITTED',
  'UNDER_REVIEW',
  'ADDITIONAL_DOCS_REQUIRED',
  'APPROVED',
  'REJECTED',
]

export default async function ApplicationDetailPage({
  params,
}: {
  params: Promise<{ id: string; locale: string }>
}) {
  const { id } = await params
  const session = await auth()
  const userId = session!.user!.id as string
  const t = await getTranslations()
  const locale = (await getLocale()) as 'ar' | 'en'

  const application = await db.loanApplication.findUnique({
    where: { id },
    include: {
      product: true,
      documents: true,
      statusHistory: { orderBy: { createdAt: 'asc' } },
      loan: true,
    },
  })

  if (!application || application.borrowerId !== userId) notFound()

  const currentStatusIdx = statusOrder.indexOf(application.status)

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <Link href="/applications" className="text-sm text-blue-600 hover:underline mb-2 inline-block">
            ← {t('nav.applications')}
          </Link>
          <h1 className="text-2xl font-bold text-gray-900">{application.applicationNo}</h1>
          <p className="text-gray-500 text-sm mt-0.5">
            {locale === 'ar' ? application.product.nameAr : (application.product.nameEn ?? application.product.nameAr)}
          </p>
        </div>
        <StatusBadge
          status={application.status}
          type="application"
          label={t(`loan.applicationStatus.${application.status}`)}
        />
      </div>

      {/* Status tracker */}
      <div className="bg-white rounded-xl border border-gray-200 p-5">
        <h2 className="font-semibold text-gray-800 mb-4">
          {locale === 'ar' ? 'حالة الطلب' : 'Application Status'}
        </h2>
        <div className="flex items-center gap-0">
          {['SUBMITTED', 'UNDER_REVIEW', 'APPROVED'].map((step, i, arr) => {
            const reached = currentStatusIdx >= statusOrder.indexOf(step)
            const isLast = i === arr.length - 1
            return (
              <div key={step} className="flex items-center flex-1">
                <div className={`w-3 h-3 rounded-full flex-shrink-0 ${reached ? 'bg-blue-600' : 'bg-gray-200'}`} />
                {!isLast && <div className={`flex-1 h-0.5 ${reached ? 'bg-blue-600' : 'bg-gray-200'}`} />}
              </div>
            )
          })}
        </div>
        <div className="flex justify-between mt-2">
          {['SUBMITTED', 'UNDER_REVIEW', 'APPROVED'].map((step) => (
            <p key={step} className="text-xs text-gray-500 text-center flex-1">
              {t(`loan.applicationStatus.${step}`)}
            </p>
          ))}
        </div>
        {application.status === 'REJECTED' && (
          <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-sm font-medium text-red-700">
              {locale === 'ar' ? 'سبب الرفض:' : 'Rejection reason:'}
            </p>
            <p className="text-sm text-red-600 mt-0.5">{application.rejectionReason ?? '-'}</p>
          </div>
        )}
      </div>

      {/* Application details */}
      <div className="bg-white rounded-xl border border-gray-200 p-5">
        <h2 className="font-semibold text-gray-800 mb-4">
          {locale === 'ar' ? 'تفاصيل الطلب' : 'Application Details'}
        </h2>
        <dl className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <dt className="text-gray-500">{t('loan.amount')}</dt>
            <dd className="font-semibold text-gray-900 mt-0.5">{formatJOD(Number(application.requestedAmount), locale)}</dd>
          </div>
          <div>
            <dt className="text-gray-500">{t('loan.term')}</dt>
            <dd className="font-semibold text-gray-900 mt-0.5">{application.requestedTermMonths} {t('common.months')}</dd>
          </div>
          <div className="col-span-2">
            <dt className="text-gray-500">{t('loan.purpose')}</dt>
            <dd className="font-semibold text-gray-900 mt-0.5">{application.purposeAr}</dd>
          </div>
          <div>
            <dt className="text-gray-500">{t('common.createdAt')}</dt>
            <dd className="font-semibold text-gray-900 mt-0.5">{formatDate(new Date(application.createdAt), locale)}</dd>
          </div>
          {application.submittedAt && (
            <div>
              <dt className="text-gray-500">{locale === 'ar' ? 'تاريخ التقديم' : 'Submitted At'}</dt>
              <dd className="font-semibold text-gray-900 mt-0.5">{formatDate(new Date(application.submittedAt), locale)}</dd>
            </div>
          )}
        </dl>
      </div>

      {/* Loan link if approved */}
      {application.loan && (
        <div className="bg-green-50 border border-green-200 rounded-xl p-5">
          <p className="text-sm font-medium text-green-800">
            {locale === 'ar' ? 'تم قبول طلبك وإنشاء القرض' : 'Your application was approved and a loan was created'}
          </p>
          <Link
            href={`/loans/${application.loan.id}` as any}
            className="mt-2 inline-block text-sm text-green-700 font-semibold hover:underline"
          >
            {application.loan.loanNo} ←
          </Link>
        </div>
      )}
    </div>
  )
}
