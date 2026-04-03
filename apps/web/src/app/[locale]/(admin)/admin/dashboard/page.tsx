import { getLocale, getTranslations } from 'next-intl/server'
import { formatJOD } from '@hawsh/shared'
import { db } from '@/lib/db'
import { Link } from '@/i18n/navigation'

export default async function AdminDashboardPage() {
  const t = await getTranslations()
  const locale = (await getLocale()) as 'ar' | 'en'

  const now = new Date()
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)

  const [
    totalActiveLoans,
    pendingApplications,
    overdueInstallments,
    disbursedThisMonth,
    collectedThisMonth,
    totalPortfolio,
    recentApplications,
  ] = await Promise.all([
    db.loan.count({ where: { status: { in: ['ACTIVE', 'PARTIALLY_PAID'] } } }),
    db.loanApplication.count({ where: { status: { in: ['SUBMITTED', 'UNDER_REVIEW'] } } }),
    db.repaymentSchedule.count({ where: { status: 'OVERDUE' } }),
    db.loan.aggregate({
      _sum: { principalAmount: true },
      where: { disbursedAt: { gte: startOfMonth } },
    }),
    db.payment.aggregate({
      _sum: { amount: true },
      where: { createdAt: { gte: startOfMonth } },
    }),
    db.loan.aggregate({
      _sum: { remainingBalance: true },
      where: { status: { in: ['ACTIVE', 'PARTIALLY_PAID'] } },
    }),
    db.loanApplication.findMany({
      where: { status: { in: ['SUBMITTED', 'UNDER_REVIEW'] } },
      include: {
        borrower: { select: { nameAr: true, nameEn: true } },
        product: { select: { nameAr: true, nameEn: true, loanType: true } },
      },
      orderBy: { submittedAt: 'asc' },
      take: 5,
    }),
  ])

  const kpis = [
    {
      label: locale === 'ar' ? 'محفظة التمويل النشطة' : 'Active Portfolio',
      value: formatJOD(Number(totalPortfolio._sum.remainingBalance ?? 0), locale),
      sub: `${totalActiveLoans} ${locale === 'ar' ? 'قرض' : 'loans'}`,
      color: 'blue',
    },
    {
      label: locale === 'ar' ? 'طلبات معلقة' : 'Pending Applications',
      value: String(pendingApplications),
      sub: locale === 'ar' ? 'تنتظر المراجعة' : 'awaiting review',
      color: 'yellow',
    },
    {
      label: locale === 'ar' ? 'صرف هذا الشهر' : 'Disbursed This Month',
      value: formatJOD(Number(disbursedThisMonth._sum.principalAmount ?? 0), locale),
      sub: '',
      color: 'green',
    },
    {
      label: locale === 'ar' ? 'تحصيل هذا الشهر' : 'Collected This Month',
      value: formatJOD(Number(collectedThisMonth._sum.amount ?? 0), locale),
      sub: '',
      color: 'emerald',
    },
    {
      label: locale === 'ar' ? 'أقساط متأخرة' : 'Overdue Installments',
      value: String(overdueInstallments),
      sub: '',
      color: overdueInstallments > 0 ? 'red' : 'gray',
    },
  ]

  const colorMap: Record<string, string> = {
    blue: 'bg-blue-50 border-blue-100',
    yellow: 'bg-yellow-50 border-yellow-100',
    green: 'bg-green-50 border-green-100',
    emerald: 'bg-emerald-50 border-emerald-100',
    red: 'bg-red-50 border-red-100',
    gray: 'bg-gray-50 border-gray-100',
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">
        {locale === 'ar' ? 'لوحة الإدارة' : 'Admin Dashboard'}
      </h1>

      {/* KPI Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        {kpis.map((kpi) => (
          <div key={kpi.label} className={`rounded-xl border p-4 ${colorMap[kpi.color]}`}>
            <p className="text-xs text-gray-500">{kpi.label}</p>
            <p className="text-xl font-bold text-gray-900 mt-1">{kpi.value}</p>
            {kpi.sub && <p className="text-xs text-gray-400 mt-0.5">{kpi.sub}</p>}
          </div>
        ))}
      </div>

      {/* Pending application queue */}
      <div className="bg-white rounded-xl border border-gray-200">
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <h2 className="font-semibold text-gray-800">
            {locale === 'ar' ? 'طلبات تنتظر المراجعة' : 'Applications Pending Review'}
          </h2>
          <Link href="/admin/applications" className="text-sm text-blue-600 hover:underline">
            {locale === 'ar' ? 'عرض الكل' : 'View all'}
          </Link>
        </div>
        {recentApplications.length === 0 ? (
          <div className="p-8 text-center text-gray-400 text-sm">{t('common.noData')}</div>
        ) : (
          <div className="divide-y divide-gray-50">
            {recentApplications.map((app) => (
              <Link
                key={app.id}
                href={`/admin/applications/${app.id}` as any}
                className="flex items-center justify-between px-5 py-4 hover:bg-gray-50 transition"
              >
                <div>
                  <p className="font-medium text-gray-900 text-sm">{app.applicationNo}</p>
                  <p className="text-xs text-gray-500">
                    {locale === 'ar' ? app.borrower.nameAr : (app.borrower.nameEn ?? app.borrower.nameAr)}
                    {' — '}
                    {locale === 'ar' ? app.product.nameAr : (app.product.nameEn ?? app.product.nameAr)}
                  </p>
                </div>
                <div className="text-end">
                  <p className="font-semibold text-gray-900 text-sm">
                    {formatJOD(Number(app.requestedAmount), locale)}
                  </p>
                  <p className="text-xs text-yellow-600">{t(`loan.applicationStatus.${app.status}`)}</p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
