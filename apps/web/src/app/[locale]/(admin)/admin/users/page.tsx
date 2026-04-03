import { db } from '@/lib/db'
import { getLocale, getTranslations } from 'next-intl/server'
import { formatDate } from '@hawsh/shared'

export default async function AdminUsersPage() {
  const t = await getTranslations()
  const locale = (await getLocale()) as 'ar' | 'en'

  const users = await db.user.findMany({
    where: { role: 'BORROWER' },
    select: {
      id: true, nameAr: true, nameEn: true, email: true,
      phone: true, nationalId: true, status: true, governorate: true,
      monthlyIncome: true, createdAt: true,
      _count: { select: { applications: true, loans: true } },
    },
    orderBy: { createdAt: 'desc' },
    take: 50,
  })

  const statusColors: Record<string, string> = {
    ACTIVE: 'bg-green-100 text-green-700',
    PENDING_VERIFICATION: 'bg-yellow-100 text-yellow-700',
    SUSPENDED: 'bg-red-100 text-red-700',
  }

  return (
    <div className="max-w-5xl mx-auto space-y-5">
      <h1 className="text-2xl font-bold text-gray-900">{t('admin.users')}</h1>

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        {users.length === 0 ? (
          <div className="p-10 text-center text-gray-400">{t('common.noData')}</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 text-gray-500 text-xs">
                  <th className="px-4 py-3 text-start font-medium">{locale === 'ar' ? 'المقترض' : 'Borrower'}</th>
                  <th className="px-4 py-3 text-start font-medium">{t('auth.phone')}</th>
                  <th className="px-4 py-3 text-start font-medium">{locale === 'ar' ? 'المحافظة' : 'Governorate'}</th>
                  <th className="px-4 py-3 text-center font-medium">{locale === 'ar' ? 'الطلبات' : 'Applications'}</th>
                  <th className="px-4 py-3 text-center font-medium">{locale === 'ar' ? 'القروض' : 'Loans'}</th>
                  <th className="px-4 py-3 text-center font-medium">{t('loan.status')}</th>
                  <th className="px-4 py-3 text-start font-medium">{t('common.createdAt')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {users.map((user) => (
                  <tr key={user.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3">
                      <p className="font-medium text-gray-900">{user.nameAr}</p>
                      <p className="text-xs text-gray-400">{user.email}</p>
                    </td>
                    <td className="px-4 py-3 text-gray-600">{user.phone ?? '-'}</td>
                    <td className="px-4 py-3 text-gray-600">{user.governorate ?? '-'}</td>
                    <td className="px-4 py-3 text-center">{user._count.applications}</td>
                    <td className="px-4 py-3 text-center">{user._count.loans}</td>
                    <td className="px-4 py-3 text-center">
                      <span className={`text-xs px-2.5 py-0.5 rounded-full font-medium ${statusColors[user.status] ?? 'bg-gray-100 text-gray-600'}`}>
                        {user.status === 'ACTIVE' ? (locale === 'ar' ? 'نشط' : 'Active')
                          : user.status === 'SUSPENDED' ? (locale === 'ar' ? 'موقوف' : 'Suspended')
                          : (locale === 'ar' ? 'قيد التحقق' : 'Pending')}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-gray-500">{formatDate(new Date(user.createdAt), locale)}</td>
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
