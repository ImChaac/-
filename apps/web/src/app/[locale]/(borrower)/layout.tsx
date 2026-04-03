import { auth } from '@/lib/auth'
import { redirect } from 'next/navigation'
import { BorrowerNav } from '@/components/shared/BorrowerNav'

export default async function BorrowerLayout({
  children,
  params,
}: {
  children: React.ReactNode
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  const session = await auth()

  if (!session) {
    redirect(`/${locale}/login`)
  }

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <BorrowerNav locale={locale} userName={(session.user as any).name ?? ''} />
      <main className="flex-1 p-6 lg:p-8 overflow-auto">
        {children}
      </main>
    </div>
  )
}
