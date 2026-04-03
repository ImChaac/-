import { auth } from '@/lib/auth'
import { redirect } from 'next/navigation'
import { AdminNav } from '@/components/shared/AdminNav'

export default async function AdminLayout({
  children,
  params,
}: {
  children: React.ReactNode
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  const session = await auth()

  if (!session) redirect(`/${locale}/login`)

  const role = (session.user as any).role
  if (!['ADMIN', 'SUPER_ADMIN', 'LOAN_OFFICER'].includes(role)) {
    redirect(`/${locale}/dashboard`)
  }

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <AdminNav
        locale={locale}
        userName={(session.user as any).name ?? ''}
        role={role}
      />
      <main className="flex-1 p-6 lg:p-8 overflow-auto">{children}</main>
    </div>
  )
}
