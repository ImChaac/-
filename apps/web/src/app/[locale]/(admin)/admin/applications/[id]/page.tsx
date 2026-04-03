import { db } from '@/lib/db'
import { notFound } from 'next/navigation'
import { getLocale, getTranslations } from 'next-intl/server'
import { formatJOD, formatDate, formatPercent } from '@hawsh/shared'
import { StatusBadge } from '@/components/shared/StatusBadge'
import { Link } from '@/i18n/navigation'
import { ApplicationDecisionForm } from '@/components/forms/ApplicationDecisionForm'

export default async function AdminApplicationDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const t = await getTranslations()
  const locale = (await getLocale()) as 'ar' | 'en'

  const application = await db.loanApplication.findUnique({
    where: { id },
    include: {
      borrower: true,
      product: true,
      documents: true,
      statusHistory: { orderBy: { createdAt: 'asc' } },
      loan: true,
    },
  })

  if (!application) notFound()

  const isReviewable = ['SUBMITTED', 'UNDER_REVIEW'].includes(application.status)

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <Link href="/admin/applications" className="text-sm text-blue-600 hover:underline mb-2 inline-block">
            ← {t('admin.applications')}
          </Link>
          <h1 className="text-2xl font-bold text-gray-900">{application.applicationNo}</h1>
        </div>
        <StatusBadge status={application.status} type="application" label={t(`loan.applicationStatus.${application.status}`)} />
      </div>

      {/* Borrower info */}
      <div className="bg-white rounded-xl border border-gray-200 p-5">
        <h2 className="font-semibold text-gray-800 mb-4">{locale === 'ar' ? 'معلومات المقترض' : 'Borrower Info'}</h2>
        <dl className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <dt className="text-gray-400 text-xs">{locale === 'ar' ? 'الاسم' : 'Name'}</dt>
            <dd className="font-medium text-gray-900 mt-0.5">{application.borrower.nameAr}</dd>
          </div>
          <div>
            <dt className="text-gray-400 text-xs">{t('auth.email')}</dt>
            <dd className="font-medium text-gray-900 mt-0.5">{application.borrower.email}</dd>
          </div>
          <div>
            <dt className="text-gray-400 text-xs">{t('auth.phone')}</dt>
            <dd className="font-medium text-gray-900 mt-0.5">{application.borrower.phone ?? '-'}</dd>
          </div>
          <div>
            <dt className="text-gray-400 text-xs">{t('auth.nationalId')}</dt>
            <dd className="font-medium text-gray-900 mt-0.5">{application.borrower.nationalId ?? '-'}</dd>
          </div>
          <div>
            <dt className="text-gray-400 text-xs">{locale === 'ar' ? 'المحافظة' : 'Governorate'}</dt>
            <dd className="font-medium text-gray-900 mt-0.5">{application.borrower.governorate ?? '-'}</dd>
          </div>
          <div>
            <dt className="text-gray-400 text-xs">{locale === 'ar' ? 'الدخل الشهري' : 'Monthly Income'}</dt>
            <dd className="font-medium text-gray-900 mt-0.5">
              {application.borrower.monthlyIncome ? formatJOD(Number(application.borrower.monthlyIncome), locale) : '-'}
            </dd>
          </div>
        </dl>
      </div>

      {/* Application details */}
      <div className="bg-white rounded-xl border border-gray-200 p-5">
        <h2 className="font-semibold text-gray-800 mb-4">{locale === 'ar' ? 'تفاصيل الطلب' : 'Application Details'}</h2>
        <dl className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <dt className="text-gray-400 text-xs">{locale === 'ar' ? 'المنتج' : 'Product'}</dt>
            <dd className="font-medium text-gray-900 mt-0.5">
              {locale === 'ar' ? application.product.nameAr : (application.product.nameEn ?? application.product.nameAr)}
            </dd>
          </div>
          <div>
            <dt className="text-gray-400 text-xs">{locale === 'ar' ? 'نوع التمويل' : 'Finance Type'}</dt>
            <dd className="font-medium text-gray-900 mt-0.5">{t(`loan.type.${application.product.loanType}`)}</dd>
          </div>
          <div>
            <dt className="text-gray-400 text-xs">{t('loan.amount')}</dt>
            <dd className="font-medium text-gray-900 mt-0.5">{formatJOD(Number(application.requestedAmount), locale)}</dd>
          </div>
          <div>
            <dt className="text-gray-400 text-xs">{t('loan.term')}</dt>
            <dd className="font-medium text-gray-900 mt-0.5">{application.requestedTermMonths} {t('common.months')}</dd>
          </div>
          <div>
            <dt className="text-gray-400 text-xs">{locale === 'ar' ? 'هامش الربح' : 'Profit Rate'}</dt>
            <dd className="font-medium text-gray-900 mt-0.5">{formatPercent(Number(application.product.profitRate), locale)}</dd>
          </div>
          <div>
            <dt className="text-gray-400 text-xs">{t('common.createdAt')}</dt>
            <dd className="font-medium text-gray-900 mt-0.5">{formatDate(new Date(application.createdAt), locale)}</dd>
          </div>
          <div className="col-span-2">
            <dt className="text-gray-400 text-xs">{t('loan.purpose')}</dt>
            <dd className="font-medium text-gray-900 mt-0.5">{application.purposeAr}</dd>
          </div>
          {application.assetDescription && (
            <>
              <div>
                <dt className="text-gray-400 text-xs">{locale === 'ar' ? 'وصف الأصل' : 'Asset Description'}</dt>
                <dd className="font-medium text-gray-900 mt-0.5">{application.assetDescription}</dd>
              </div>
              <div>
                <dt className="text-gray-400 text-xs">{locale === 'ar' ? 'سعر التكلفة' : 'Cost Price'}</dt>
                <dd className="font-medium text-gray-900 mt-0.5">
                  {application.assetCostPrice ? formatJOD(Number(application.assetCostPrice), locale) : '-'}
                </dd>
              </div>
            </>
          )}
        </dl>
      </div>

      {/* Documents */}
      {application.documents.length > 0 && (
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <h2 className="font-semibold text-gray-800 mb-4">{locale === 'ar' ? 'المستندات' : 'Documents'}</h2>
          <div className="space-y-2">
            {application.documents.map((doc) => (
              <div key={doc.id} className="flex items-center justify-between text-sm p-3 bg-gray-50 rounded-lg">
                <div>
                  <p className="font-medium text-gray-800">{doc.fileName}</p>
                  <p className="text-xs text-gray-400">{doc.type} · {(doc.fileSize / 1024).toFixed(0)} KB</p>
                </div>
                <span className={`text-xs px-2 py-0.5 rounded-full ${doc.isVerified ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                  {doc.isVerified ? (locale === 'ar' ? 'موثّق' : 'Verified') : (locale === 'ar' ? 'قيد المراجعة' : 'Pending')}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Decision form */}
      {isReviewable && (
        <ApplicationDecisionForm
          applicationId={id}
          product={{
            minAmount: Number(application.product.minAmount),
            maxAmount: Number(application.product.maxAmount),
            minTermMonths: application.product.minTermMonths,
            maxTermMonths: application.product.maxTermMonths,
          }}
          locale={locale}
        />
      )}

      {/* Approved loan link */}
      {application.loan && (
        <div className="bg-green-50 border border-green-200 rounded-xl p-5">
          <p className="text-sm text-green-700">{locale === 'ar' ? 'تم إنشاء القرض:' : 'Loan created:'}</p>
          <Link href={`/admin/loans/${application.loan.id}` as any} className="font-semibold text-green-800 hover:underline">
            {application.loan.loanNo}
          </Link>
        </div>
      )}
    </div>
  )
}
