import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireAuth } from '@/lib/api-helpers'

export async function GET() {
  const { error } = await requireAuth(['ADMIN', 'SUPER_ADMIN', 'LOAN_OFFICER'])
  if (error) return error

  const now = new Date()
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)

  const [
    totalActiveLoans,
    totalLoans,
    pendingApplications,
    overdueLoans,
    disbursedThisMonth,
    collectedThisMonth,
    totalPortfolio,
  ] = await Promise.all([
    db.loan.count({ where: { status: { in: ['ACTIVE', 'PARTIALLY_PAID'] } } }),
    db.loan.count(),
    db.loanApplication.count({ where: { status: { in: ['SUBMITTED', 'UNDER_REVIEW'] } } }),
    db.loan.count({ where: { status: 'DEFAULTED', overdueInstallments: { gt: 0 } } }),
    db.loan.aggregate({
      _sum: { principalAmount: true },
      where: { disbursedAt: { gte: startOfMonth } },
    }),
    db.payment.aggregate({
      _sum: { amount: true },
      where: { createdAt: { gte: startOfMonth } },
    }),
    db.loan.aggregate({
      _sum: { remainingBalance: true },
      where: { status: { in: ['ACTIVE', 'PARTIALLY_PAID'] } },
    }),
  ])

  // Overdue installments
  const overdueInstallments = await db.repaymentSchedule.count({
    where: { status: 'OVERDUE' },
  })

  return NextResponse.json({
    data: {
      totalActiveLoans,
      totalLoans,
      pendingApplications,
      overdueLoans,
      overdueInstallments,
      disbursedThisMonth: Number(disbursedThisMonth._sum.principalAmount ?? 0),
      collectedThisMonth: Number(collectedThisMonth._sum.amount ?? 0),
      totalPortfolio: Number(totalPortfolio._sum.remainingBalance ?? 0),
      overdueRate: totalLoans > 0 ? (overdueLoans / totalLoans) * 100 : 0,
    },
  })
}
