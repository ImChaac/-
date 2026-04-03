import { db } from '@/lib/db'
import { getLocale, getTranslations } from 'next-intl/server'
import { formatJOD, formatDate } from '@hawsh/shared'
import { StatusBadge } from '@/components/shared/StatusBadge'
import { Link } from '@/i18n/navigation'

export default async function AdminApplicationsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; page?: string }>
}) {
  const { status, page: pageParam } = await searchParams
  const t = await getTranslations()
  const locale = (await getLocale()) as 'ar' | 'en'
  const page = parseInt(pageParam ?? '1')
  const pageSize = 20

  const where: any = status ? { status } : {}

  const [applications, total] = await Promise.all([
    db.loanApplication.findMany({
      where,
      include: {
        borrower: { select: { nameAr: true, nameEn: true, phone: true } },
        product: { select: { nameAr: true, nameEn: true, loanType: true } },
      },
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    db.loanApplication.count({ where }),
  ])

  const statuses = [
    '', 'SUBMITTED', 'UNDER_REVIEW', 'ADDITIONAL_DOCS_REQUIRED', 'APPROVED', 'REJECTED',
  ]

  return (
    <div className="max-w-5xl mx-auto space-y-5">
      <h1 className="text-2xl font-bold text-gray-900">{t('admin.applications')}</h1>

      {/* Status filter pills */}
      <div className="flex gap-2 flex-wrap">
        {statuses.map((s) => (
          <Link
            key={s}
            href={s ? (`/admin/applications?status=${s}` as any) : '/admin/applications'}
            className={`px-3 py-1.5 rounded-full text-xs font-medium border transition ${
              status === s || (!status && !s)
                ? 'bg-blue-700 text-white border-blue-700'
                : 'bg-white text-gray-600 border-gray-200 hover:border-blue-300'
            }`}
          >
            {s ? t(`loan.applicationStatus.${s}`) : (locale === 'ar' ? 'الكل' : 'All')}
          </Link>
        ))}
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        {applications.length === 0 ? (
          <div className="p-10 text-center text-gray-400">{t('common.noData')}</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 text-gray-500 text-xs">
                  <th className="px-4 py-3 text-start font-medium">{locale === 'ar' ? 'رقم الطلب' : 'Application #'}</th>
                  <th className="px-4 py-3 text-start font-medium">{locale === 'ar' ? 'المقترض' : 'Borrower'}</th>
                  <th className="px-4 py-3 text-start font-medium">{locale === 'ar' ? 'المنتج' : 'Product'}</th>
                  <th className="px-4 py-3 text-end font-medium">{t('loan.amount')}</th>
                  <th className="px-4 py-3 text-center font-medium">{t('loan.status')}</th>
                  <th className="px-4 py-3 text-start font-medium">{t('common.createdAt')}</th>
                  <th className="px-4 py-3 text-center font-medium">{t('common.actions')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {applications.map((app) => (
                  <tr key={app.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 font-medium text-blue-700">{app.applicationNo}</td>
                    <td className="px-4 py-3">
                      <p>{locale === 'ar' ? app.borrower.nameAr : (app.borrower.nameEn ?? app.borrower.nameAr)}</p>
                      <p className="text-xs text-gray-400">{app.borrower.phone}</p>
                    </td>
                    <td className="px-4 py-3 text-gray-600">
                      {locale === 'ar' ? app.product.nameAr : (app.product.nameEn ?? app.product.nameAr)}
                    </td>
                    <td className="px-4 py-3 text-end font-semibold">
                      {formatJOD(Number(app.requestedAmount), locale)}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <StatusBadge status={app.status} type="application" label={t(`loan.applicationStatus.${app.status}`)} />
                    </td>
                    <td className="px-4 py-3 text-gray-500 text-xs">{formatDate(new Date(app.createdAt), locale)}</td>
                    <td className="px-4 py-3 text-center">
                      <Link
                        href={`/admin/applications/${app.id}` as any}
                        className="text-blue-600 hover:underline text-xs font-medium"
                      >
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

      {/* Pagination */}
      {total > pageSize && (
        <div className="flex justify-center gap-2">
          {Array.from({ length: Math.ceil(total / pageSize) }, (_, i) => i + 1).map((p) => (
            <Link
              key={p}
              href={`/admin/applications?${status ? `status=${status}&` : ''}page=${p}` as any}
              className={`w-8 h-8 flex items-center justify-center rounded-lg text-sm ${
                p === page ? 'bg-blue-700 text-white' : 'border border-gray-200 text-gray-600 hover:border-blue-300'
              }`}
            >
              {p}
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
