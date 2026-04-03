import { redirect } from 'next/navigation'
import { auth } from '@/lib/auth'

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  const session = await auth()

  if (!session) {
    redirect(`/${locale}/login`)
  }

  const role = (session.user as any).role
  if (['ADMIN', 'SUPER_ADMIN', 'LOAN_OFFICER'].includes(role)) {
    redirect(`/${locale}/admin/dashboard`)
  }

  redirect(`/${locale}/dashboard`)
}
