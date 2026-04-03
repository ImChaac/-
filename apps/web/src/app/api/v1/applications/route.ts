import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { db } from '@/lib/db'
import { requireAuth } from '@/lib/api-helpers'

export async function GET(request: NextRequest) {
  const { session, error } = await requireAuth()
  if (error) return error

  const userId = session!.user!.id as string
  const role = (session!.user as any).role
  const { searchParams } = new URL(request.url)
  const status = searchParams.get('status')
  const page = parseInt(searchParams.get('page') ?? '1')
  const pageSize = parseInt(searchParams.get('pageSize') ?? '20')

  const isAdmin = ['ADMIN', 'SUPER_ADMIN', 'LOAN_OFFICER'].includes(role)

  const where: any = {
    ...(isAdmin ? {} : { borrowerId: userId }),
    ...(status ? { status } : {}),
  }

  const [applications, total] = await Promise.all([
    db.loanApplication.findMany({
      where,
      include: {
        borrower: { select: { id: true, nameAr: true, nameEn: true, email: true } },
        product: { select: { id: true, nameAr: true, nameEn: true, loanType: true } },
      },
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    db.loanApplication.count({ where }),
  ])

  return NextResponse.json({
    data: applications,
    pagination: { total, page, pageSize, totalPages: Math.ceil(total / pageSize) },
  })
}

const createApplicationSchema = z.object({
  productId: z.string().min(1),
  requestedAmount: z.number().positive(),
  requestedTermMonths: z.number().int().positive(),
  purposeAr: z.string().min(3),
  purposeEn: z.string().optional(),
  assetDescription: z.string().optional(),
  assetCostPrice: z.number().positive().optional(),
  employmentStatus: z.string().optional(),
  monthlyIncome: z.number().positive().optional(),
})

export async function POST(request: NextRequest) {
  const { session, error } = await requireAuth()
  if (error) return error

  const borrowerId = session!.user!.id as string
  const body = await request.json()
  const parsed = createApplicationSchema.safeParse(body)

  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Validation failed', details: parsed.error.flatten().fieldErrors },
      { status: 422 }
    )
  }

  // Generate sequential application number
  const count = await db.loanApplication.count()
  const year = new Date().getFullYear()
  const applicationNo = `HAW-${year}-${String(count + 1).padStart(5, '0')}`

  const application = await db.loanApplication.create({
    data: {
      ...parsed.data,
      borrowerId,
      applicationNo,
      status: 'DRAFT',
    },
    include: {
      product: { select: { id: true, nameAr: true, nameEn: true, loanType: true } },
    },
  })

  return NextResponse.json({ data: application }, { status: 201 })
}
