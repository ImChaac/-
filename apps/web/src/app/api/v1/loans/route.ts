import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireAuth } from '@/lib/api-helpers'

export async function GET(request: NextRequest) {
  const { session, error } = await requireAuth()
  if (error) return error

  const userId = session!.user!.id as string
  const role = (session!.user as any).role
  const isAdmin = ['ADMIN', 'SUPER_ADMIN', 'LOAN_OFFICER'].includes(role)

  const { searchParams } = new URL(request.url)
  const status = searchParams.get('status')
  const page = parseInt(searchParams.get('page') ?? '1')
  const pageSize = parseInt(searchParams.get('pageSize') ?? '20')

  const where: any = {
    ...(isAdmin ? {} : { borrowerId: userId }),
    ...(status ? { status } : {}),
  }

  const [loans, total] = await Promise.all([
    db.loan.findMany({
      where,
      include: {
        borrower: { select: { id: true, nameAr: true, nameEn: true, email: true, phone: true } },
        product: { select: { id: true, nameAr: true, nameEn: true, loanType: true } },
        _count: { select: { repaymentSchedule: true, payments: true } },
      },
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    db.loan.count({ where }),
  ])

  return NextResponse.json({
    data: loans,
    pagination: { total, page, pageSize, totalPages: Math.ceil(total / pageSize) },
  })
}
