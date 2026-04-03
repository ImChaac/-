import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { getTranslations } from 'next-intl/server'
import { getLocale } from 'next-intl/server'
import { formatJOD, formatDate } from '@hawsh/shared'
import { StatusBadge } from '@/components/shared/StatusBadge'
import { Link } from '@/i18n/navigation'

export default async function BorrowerDashboardPage() {
  const session = await auth()
  const userId = session!.user!.id as string
  const t = await getTranslations()
  const locale = (await getLocale()) as 'ar' | 'en'

  const [activeLoans, recentApplications, nextInstallment] = await Promise.all([
    db.loan.findMany({
      where: { borrowerId: userId, status: { in: ['ACTIVE', 'PARTIALLY_PAID'] } },
      include: { product: { select: { nameAr: true, nameEn: true, loanType: true } } },
      orderBy: { createdAt: 'desc' },
      take: 3,
    }),
    db.loanApplication.findMany({
      where: { borrowerId: userId, status: { not: 'DRAFT' } },
      include: { product: { select: { nameAr: true, nameEn: true } } },
      orderBy: { createdAt: 'desc' },
      take: 3,
    }),
    db.repaymentSchedule.findFirst({
      where: {
        loan: { borrowerId: userId },
        status: { in: ['PENDING', 'OVERDUE'] },
      },
      include: { loan: { select: { id: true, loanNo: true } } },
      orderBy: { dueDate: 'asc' },
    }),
  ])

  const totalOutstanding = activeLoans.reduce((sum, l) => sum + Number(l.remainingBalance), 0)

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Welcome */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          {locale === 'ar' ? `أهلاً، ${session!.user!.name}` : `Welcome, ${(session!.user as any).nameEn ?? session!.user!.name}`}
        </h1>
        <p className="text-gray-500 text-sm mt-1">{formatDate(new Date(), locale)}</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <p className="text-xs text-gray-500 uppercase tracking-wider">{locale === 'ar' ? 'الرصيد المستحق' : 'Outstanding Balance'}</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{formatJOD(totalOutstanding, locale)}</p>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <p className="text-xs text-gray-500 uppercase tracking-wider">{locale === 'ar' ? 'قروض نشطة' : 'Active Loans'}</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{activeLoans.length}</p>
        </div>
        <div className={`rounded-xl border p-5 ${nextInstallment ? (new Date() > new Date(nextInstallment.dueDate) ? 'bg-red-50 border-red-200' : 'bg-blue-50 border-blue-200') : 'bg-gray-50 border-gray-200'}`}>
          <p className="text-xs text-gray-500 uppercase tracking-wider">{locale === 'ar' ? 'القسط القادم' : 'Next Payment'}</p>
          {nextInstallment ? (
            <>
              <p className="text-2xl font-bold text-gray-900 mt-1">{formatJOD(Number(nextInstallment.totalDue), locale)}</p>
              <p className="text-xs text-gray-500 mt-1">{formatDate(new Date(nextInstallment.dueDate), locale)}</p>
            </>
          ) : (
            <p className="text-sm text-gray-400 mt-2">{locale === 'ar' ? 'لا يوجد' : 'None'}</p>
          )}
        </div>
      </div>

      {/* Active Loans */}
      {activeLoans.length > 0 && (
        <div className="bg-white rounded-xl border border-gray-200">
          <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
            <h2 className="font-semibold text-gray-800">{t('nav.loans')}</h2>
            <Link href="/loans" className="text-sm text-blue-600 hover:underline">{locale === 'ar' ? 'عرض الكل' : 'View all'}</Link>
          </div>
          <div className="divide-y divide-gray-50">
            {activeLoans.map((loan) => (
              <Link key={loan.id} href={`/loans/${loan.id}` as any} className="flex items-center justify-between px-5 py-4 hover:bg-gray-50 transition">
                <div>
                  <p className="font-medium text-gray-900 text-sm">{loan.loanNo}</p>
                  <p className="text-xs text-gray-500">{locale === 'ar' ? loan.product.nameAr : (loan.product.nameEn ?? loan.product.nameAr)}</p>
                </div>
                <div className="text-end">
                  <p className="font-semibold text-gray-900 text-sm">{formatJOD(Number(loan.remainingBalance), locale)}</p>
                  <StatusBadge status={loan.status} type="loan" label={t(`loan.loanStatus.${loan.status}`)} />
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Recent Applications */}
      {recentApplications.length > 0 && (
        <div className="bg-white rounded-xl border border-gray-200">
          <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
            <h2 className="font-semibold text-gray-800">{t('nav.applications')}</h2>
            <Link href="/applications" className="text-sm text-blue-600 hover:underline">{locale === 'ar' ? 'عرض الكل' : 'View all'}</Link>
          </div>
          <div className="divide-y divide-gray-50">
            {recentApplications.map((app) => (
              <Link key={app.id} href={`/applications/${app.id}` as any} className="flex items-center justify-between px-5 py-4 hover:bg-gray-50 transition">
                <div>
                  <p className="font-medium text-gray-900 text-sm">{app.applicationNo}</p>
                  <p className="text-xs text-gray-500">{locale === 'ar' ? app.product.nameAr : (app.product.nameEn ?? app.product.nameAr)}</p>
                </div>
                <StatusBadge status={app.status} type="application" label={t(`loan.applicationStatus.${app.status}`)} />
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Empty state */}
      {activeLoans.length === 0 && recentApplications.length === 0 && (
        <div className="bg-white rounded-xl border border-gray-200 p-10 text-center">
          <p className="text-gray-400 mb-4">{locale === 'ar' ? 'لا يوجد لديك تمويل حالياً' : 'You have no active financing'}</p>
          <Link href="/apply" className="inline-block bg-blue-700 text-white px-6 py-2.5 rounded-lg text-sm font-medium hover:bg-blue-800 transition">
            {t('loan.apply')}
          </Link>
        </div>
      )}
    </div>
  )
}
