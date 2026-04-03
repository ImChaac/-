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
    select: { borrowerId: true },
  })

  if (!loan) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  if (!isAdmin && loan.borrowerId !== userId) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const schedule = await db.repaymentSchedule.findMany({
    where: { loanId: id },
    orderBy: { installmentNumber: 'asc' },
  })

  return NextResponse.json({ data: schedule })
}
