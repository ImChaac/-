import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { getLocale, getTranslations } from 'next-intl/server'
import { formatJOD, formatDate } from '@hawsh/shared'
import { StatusBadge } from '@/components/shared/StatusBadge'
import { Link } from '@/i18n/navigation'

export default async function ApplicationsPage() {
  const session = await auth()
  const userId = session!.user!.id as string
  const t = await getTranslations()
  const locale = (await getLocale()) as 'ar' | 'en'

  const applications = await db.loanApplication.findMany({
    where: { borrowerId: userId },
    include: { product: { select: { nameAr: true, nameEn: true, loanType: true } } },
    orderBy: { createdAt: 'desc' },
  })

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">{t('nav.applications')}</h1>
        <Link
          href="/apply"
          className="bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-800 transition"
        >
          + {t('nav.apply')}
        </Link>
      </div>

      {applications.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-200 p-10 text-center">
          <p className="text-gray-400">{t('common.noData')}</p>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 divide-y divide-gray-100">
          {applications.map((app) => (
            <Link
              key={app.id}
              href={`/applications/${app.id}` as any}
              className="flex items-center justify-between px-5 py-4 hover:bg-gray-50 transition"
            >
              <div className="space-y-1">
                <p className="font-semibold text-gray-900 text-sm">{app.applicationNo}</p>
                <p className="text-xs text-gray-500">
                  {locale === 'ar'
                    ? app.product.nameAr
                    : (app.product.nameEn ?? app.product.nameAr)}
                </p>
                <p className="text-xs text-gray-400">{formatDate(new Date(app.createdAt), locale)}</p>
              </div>
              <div className="text-end space-y-1">
                <p className="font-semibold text-gray-900 text-sm">
                  {formatJOD(Number(app.requestedAmount), locale)}
                </p>
                <StatusBadge
                  status={app.status}
                  type="application"
                  label={t(`loan.applicationStatus.${app.status}`)}
                />
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
