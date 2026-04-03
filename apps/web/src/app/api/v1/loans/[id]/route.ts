import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireAuth } from '@/lib/api-helpers'

export async function GET(_: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { session, error } = await requireAuth()
  if (error) return error

  const { id } = await params
  const userId = session!.user!.id as string
  const role = (session!.user as any).role
  const isAdmin = ['ADMIN', 'SUPER_ADMIN', 'LOAN_OFFICER'].includes(role)

  const loan = await db.loan.findUnique({
    where: { id },
    include: {
      borrower: { select: { id: true, nameAr: true, nameEn: true, email: true, phone: true, governorate: true } },
      product: true,
      application: { select: { id: true, applicationNo: true, purposeAr: true, purposeEn: true } },
      repaymentSchedule: { orderBy: { installmentNumber: 'asc' } },
      payments: { orderBy: { createdAt: 'desc' }, take: 10 },
    },
  })

  if (!loan) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  if (!isAdmin && loan.borrowerId !== userId) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  return NextResponse.json({ data: loan })
}
