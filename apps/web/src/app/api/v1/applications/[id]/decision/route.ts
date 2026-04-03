import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { db } from '@/lib/db'
import { requireAuth } from '@/lib/api-helpers'
import { calculateMurabahaSchedule, calculateAmortizationSchedule } from '@hawsh/shared'

const decisionSchema = z.object({
  decision: z.enum(['APPROVED', 'REJECTED']),
  approvedAmount: z.number().positive().optional(),
  approvedTermMonths: z.number().int().positive().optional(),
  rejectionReason: z.string().optional(),
  reviewerNotes: z.string().optional(),
})

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { session, error } = await requireAuth(['ADMIN', 'SUPER_ADMIN', 'LOAN_OFFICER'])
  if (error) return error

  const { id } = await params
  const reviewerId = session!.user!.id as string
  const body = await request.json()
  const parsed = decisionSchema.safeParse(body)

  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Validation failed', details: parsed.error.flatten().fieldErrors },
      { status: 422 }
    )
  }

  const application = await db.loanApplication.findUnique({
    where: { id },
    include: { product: true },
  })

  if (!application) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  if (!['SUBMITTED', 'UNDER_REVIEW'].includes(application.status)) {
    return NextResponse.json({ error: 'Application is not reviewable' }, { status: 400 })
  }

  const { decision, approvedAmount, approvedTermMonths, rejectionReason, reviewerNotes } = parsed.data

  if (decision === 'APPROVED') {
    if (!approvedAmount || !approvedTermMonths) {
      return NextResponse.json({ error: 'approvedAmount and approvedTermMonths required for approval' }, { status: 422 })
    }

    const product = application.product
    const isIslamic = product.loanType !== 'CONVENTIONAL'
    const rate = isIslamic
      ? Number(product.profitRate)
      : Number(product.annualInterestRate ?? product.profitRate)

    const financeResult = isIslamic
      ? calculateMurabahaSchedule(approvedAmount, rate, approvedTermMonths)
      : calculateAmortizationSchedule(approvedAmount, rate, approvedTermMonths)

    const processingFee = approvedAmount * Number(product.processingFeeRate)

    // Generate loan number
    const loanCount = await db.loan.count()
    const year = new Date().getFullYear()
    const loanNo = `HAW-L-${year}-${String(loanCount + 1).padStart(5, '0')}`

    await db.$transaction([
      db.loanApplication.update({
        where: { id },
        data: {
          status: 'APPROVED',
          decidedAt: new Date(),
          reviewedById: reviewerId,
          reviewerNotes,
          statusHistory: {
            create: {
              fromStatus: application.status as any,
              toStatus: 'APPROVED',
              changedById: reviewerId,
              notes: reviewerNotes,
            },
          },
        },
      }),
      db.loan.create({
        data: {
          loanNo,
          applicationId: id,
          borrowerId: application.borrowerId,
          officerId: reviewerId,
          productId: application.productId,
          principalAmount: approvedAmount,
          termMonths: approvedTermMonths,
          profitAmount: isIslamic
            ? (financeResult as any).profitAmount
            : (financeResult as any).totalInterest,
          totalRepayable: financeResult.totalRepayable,
          appliedRate: rate,
          processingFee,
          remainingBalance: financeResult.totalRepayable,
          status: 'PENDING_DISBURSEMENT',
        },
      }),
    ])
  } else {
    await db.loanApplication.update({
      where: { id },
      data: {
        status: 'REJECTED',
        decidedAt: new Date(),
        reviewedById: reviewerId,
        reviewerNotes,
        rejectionReason,
        statusHistory: {
          create: {
            fromStatus: application.status as any,
            toStatus: 'REJECTED',
            changedById: reviewerId,
            notes: rejectionReason,
          },
        },
      },
    })
  }

  const updated = await db.loanApplication.findUnique({ where: { id }, include: { loan: true } })
  return NextResponse.json({ data: updated })
}
