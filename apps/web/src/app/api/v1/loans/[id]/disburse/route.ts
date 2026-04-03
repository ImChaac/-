import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { db } from '@/lib/db'
import { requireAuth } from '@/lib/api-helpers'
import { calculateMurabahaSchedule, calculateAmortizationSchedule } from '@hawsh/shared'

const disburseSchema = z.object({
  disbursementMethod: z.enum(['BANK_TRANSFER', 'CASH', 'CLIQ', 'MOBILE_WALLET', 'CHECK']),
  disbursementRef: z.string().optional(),
  disbursedAt: z.string().optional(), // ISO date string
})

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { session, error } = await requireAuth(['ADMIN', 'SUPER_ADMIN', 'LOAN_OFFICER'])
  if (error) return error

  const { id } = await params
  const body = await request.json()
  const parsed = disburseSchema.safeParse(body)

  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Validation failed', details: parsed.error.flatten().fieldErrors },
      { status: 422 }
    )
  }

  const loan = await db.loan.findUnique({
    where: { id },
    include: { product: true },
  })

  if (!loan) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  if (loan.status !== 'PENDING_DISBURSEMENT') {
    return NextResponse.json({ error: 'Loan is not pending disbursement' }, { status: 400 })
  }

  const disbursedAt = parsed.data.disbursedAt ? new Date(parsed.data.disbursedAt) : new Date()
  const maturityDate = new Date(disbursedAt)
  maturityDate.setMonth(maturityDate.getMonth() + loan.termMonths)

  // Generate repayment schedule
  const principal = Number(loan.principalAmount)
  const rate = Number(loan.appliedRate)
  const isIslamic = loan.product.loanType !== 'CONVENTIONAL'

  const financeResult = isIslamic
    ? calculateMurabahaSchedule(principal, rate, loan.termMonths, disbursedAt)
    : calculateAmortizationSchedule(principal, rate, loan.termMonths, disbursedAt)

  await db.$transaction([
    db.loan.update({
      where: { id },
      data: {
        status: 'ACTIVE',
        disbursedAt,
        maturityDate,
        disbursementMethod: parsed.data.disbursementMethod,
        disbursementRef: parsed.data.disbursementRef,
      },
    }),
    db.repaymentSchedule.createMany({
      data: financeResult.schedule.map((inst) => ({
        loanId: id,
        installmentNumber: inst.installmentNumber,
        dueDate: inst.dueDate,
        principalAmount: inst.principalAmount,
        profitAmount: inst.profitAmount,
        totalDue: inst.totalDue,
        balanceAfter: inst.balanceAfter,
        status: 'PENDING',
      })),
    }),
  ])

  const updated = await db.loan.findUnique({
    where: { id },
    include: { repaymentSchedule: { orderBy: { installmentNumber: 'asc' } } },
  })

  return NextResponse.json({ data: updated })
}
