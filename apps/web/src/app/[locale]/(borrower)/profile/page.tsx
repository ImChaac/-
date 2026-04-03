import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { getLocale, getTranslations } from 'next-intl/server'

export default async function ProfilePage() {
  const session = await auth()
  const userId = session!.user!.id as string
  const t = await getTranslations()
  const locale = (await getLocale()) as 'ar' | 'en'

  const user = await db.user.findUnique({
    where: { id: userId },
    select: {
      nameAr: true, nameEn: true, email: true, phone: true,
      nationalId: true, governorate: true, employmentStatus: true,
      monthlyIncome: true, preferredLanguage: true, createdAt: true,
    },
  })

  if (!user) return null

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">{t('nav.profile')}</h1>

      <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-5">
        {/* Avatar placeholder */}
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 text-2xl font-bold">
            {user.nameAr.charAt(0)}
          </div>
          <div>
            <p className="font-semibold text-gray-900 text-lg">{user.nameAr}</p>
            {user.nameEn && <p className="text-gray-500 text-sm">{user.nameEn}</p>}
          </div>
        </div>

        <hr className="border-gray-100" />

        <dl className="grid grid-cols-2 gap-4 text-sm">
          {[
            { label: t('auth.email'), value: user.email },
            { label: t('auth.phone'), value: user.phone ?? '-' },
            { label: t('auth.nationalId'), value: user.nationalId ?? '-' },
            { label: locale === 'ar' ? 'المحافظة' : 'Governorate', value: user.governorate ?? '-' },
            {
              label: locale === 'ar' ? 'الحالة الوظيفية' : 'Employment Status',
              value: user.employmentStatus ?? '-',
            },
            {
              label: locale === 'ar' ? 'الدخل الشهري' : 'Monthly Income',
              value: user.monthlyIncome ? `${Number(user.monthlyIncome).toFixed(3)} JOD` : '-',
            },
          ].map((item) => (
            <div key={item.label}>
              <dt className="text-gray-400 text-xs">{item.label}</dt>
              <dd className="font-medium text-gray-900 mt-0.5">{item.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  )
}
