import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { db } from '@/lib/db'
import { requireAuth } from '@/lib/api-helpers'

const createPaymentSchema = z.object({
  loanId: z.string().min(1),
  installmentId: z.string().optional(),
  amount: z.number().positive(),
  method: z.enum(['BANK_TRANSFER', 'CASH', 'CLIQ', 'MOBILE_WALLET', 'CHECK']),
  transactionRef: z.string().optional(),
  bankName: z.string().optional(),
  notes: z.string().optional(),
})

export async function GET(request: NextRequest) {
  const { session, error } = await requireAuth()
  if (error) return error

  const userId = session!.user!.id as string
  const role = (session!.user as any).role
  const isAdmin = ['ADMIN', 'SUPER_ADMIN', 'LOAN_OFFICER'].includes(role)

  const { searchParams } = new URL(request.url)
  const loanId = searchParams.get('loanId')
  const page = parseInt(searchParams.get('page') ?? '1')
  const pageSize = parseInt(searchParams.get('pageSize') ?? '20')

  const where: any = {
    ...(isAdmin ? {} : { payerId: userId }),
    ...(loanId ? { loanId } : {}),
  }

  const [payments, total] = await Promise.all([
    db.payment.findMany({
      where,
      include: {
        loan: { select: { id: true, loanNo: true } },
        payer: { select: { id: true, nameAr: true, nameEn: true } },
      },
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    db.payment.count({ where }),
  ])

  return NextResponse.json({
    data: payments,
    pagination: { total, page, pageSize, totalPages: Math.ceil(total / pageSize) },
  })
}

export async function POST(request: NextRequest) {
  const { session, error } = await requireAuth(['ADMIN', 'SUPER_ADMIN', 'LOAN_OFFICER'])
  if (error) return error

  const officerId = session!.user!.id as string
  const body = await request.json()
  const parsed = createPaymentSchema.safeParse(body)

  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Validation failed', details: parsed.error.flatten().fieldErrors },
      { status: 422 }
    )
  }

  const { loanId, installmentId, amount, method, transactionRef, bankName, notes } = parsed.data

  const loan = await db.loan.findUnique({
    where: { id: loanId },
    include: {
      repaymentSchedule: {
        where: { status: { in: ['PENDING', 'OVERDUE', 'PARTIALLY_PAID'] } },
        orderBy: { installmentNumber: 'asc' },
      },
    },
  })

  if (!loan) return NextResponse.json({ error: 'Loan not found' }, { status: 404 })
  if (!['ACTIVE', 'PARTIALLY_PAID', 'DEFAULTED'].includes(loan.status)) {
    return NextResponse.json({ error: 'Loan is not active' }, { status: 400 })
  }

  // Generate payment reference
  const paymentCount = await db.payment.count()
  const year = new Date().getFullYear()
  const paymentRef = `HAW-P-${year}-${String(paymentCount + 1).padStart(5, '0')}`

  // Determine which installment to apply to (earliest unpaid if not specified)
  const targetInstallmentId = installmentId ?? loan.repaymentSchedule[0]?.id

  const newTotalPaid = Number(loan.totalPaid) + amount
  const newRemaining = Math.max(0, Number(loan.remainingBalance) - amount)
  const isFullyPaid = newRemaining <= 0.001

  await db.$transaction(async (tx) => {
    // Create payment record
    await tx.payment.create({
      data: {
        paymentRef,
        loanId,
        installmentId: targetInstallmentId,
        payerId: loan.borrowerId,
        amount,
        method,
        transactionRef,
        bankName,
        notes,
        recordedById: officerId,
      },
    })

    // Update installment if specified
    if (targetInstallmentId) {
      const installment = await tx.repaymentSchedule.findUnique({ where: { id: targetInstallmentId } })
      if (installment) {
        const installmentPaid = Number(installment.paidAmount) + amount
        const isPaid = installmentPaid >= Number(installment.totalDue) - 0.001
        await tx.repaymentSchedule.update({
          where: { id: targetInstallmentId },
          data: {
            paidAmount: installmentPaid,
            status: isPaid ? 'PAID' : 'PARTIALLY_PAID',
            paidAt: isPaid ? new Date() : undefined,
          },
        })
      }
    }

    // Update loan totals
    await tx.loan.update({
      where: { id: loanId },
      data: {
        totalPaid: newTotalPaid,
        remainingBalance: newRemaining,
        status: isFullyPaid ? 'FULLY_PAID' : newTotalPaid > 0 ? 'PARTIALLY_PAID' : 'ACTIVE',
      },
    })
  })

  const payment = await db.payment.findUnique({
    where: { paymentRef },
    include: { loan: { select: { id: true, loanNo: true } } },
  })

  return NextResponse.json({ data: payment }, { status: 201 })
}
