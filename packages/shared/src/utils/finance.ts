/**
 * Finance calculation utilities for حوش.
 *
 * Murabaha: Fixed-price sale. The total repayable amount is agreed upfront.
 * No compounding — profitAmount is calculated once at origination.
 *
 * Conventional: Standard reducing-balance amortization (equal installments).
 */

export interface Installment {
  installmentNumber: number
  dueDate: Date
  principalAmount: number
  profitAmount: number
  totalDue: number
  balanceAfter: number
}

export interface MurabahaResult {
  principalAmount: number
  profitAmount: number
  totalRepayable: number
  monthlyInstallment: number
  schedule: Installment[]
}

export interface ConventionalResult {
  principalAmount: number
  totalInterest: number
  totalRepayable: number
  monthlyInstallment: number
  schedule: Installment[]
}

/**
 * Calculate a Murabaha repayment schedule.
 *
 * Formula:
 *   totalSalePrice = principal × (1 + profitRate)
 *   monthlyInstallment = totalSalePrice / termMonths
 *
 * Each installment has equal totalDue. The profit portion is spread evenly.
 *
 * @param principal     - Cost price / financed amount (JOD)
 * @param profitRate    - Total profit rate as decimal (e.g., 0.085 = 8.5%)
 * @param termMonths    - Number of monthly installments
 * @param startDate     - Disbursement date (first due = startDate + 1 month)
 */
export function calculateMurabahaSchedule(
  principal: number,
  profitRate: number,
  termMonths: number,
  startDate: Date = new Date()
): MurabahaResult {
  const profitAmount = round3(principal * profitRate)
  const totalRepayable = round3(principal + profitAmount)
  const monthlyInstallment = round3(totalRepayable / termMonths)

  // Monthly profit and principal portions (spread evenly)
  const monthlyProfit = round3(profitAmount / termMonths)
  const monthlyPrincipal = round3(principal / termMonths)

  const schedule: Installment[] = []
  let balance = totalRepayable

  for (let i = 1; i <= termMonths; i++) {
    const dueDate = addMonths(startDate, i)

    // Last installment absorbs any rounding difference
    const isLast = i === termMonths
    const installmentPrincipal = isLast ? round3(balance - monthlyProfit * (termMonths - i + 1 - 1)) : monthlyPrincipal
    const installmentProfit = monthlyProfit
    const installmentTotal = isLast ? round3(balance) : monthlyInstallment

    balance = round3(balance - installmentTotal)

    schedule.push({
      installmentNumber: i,
      dueDate,
      principalAmount: installmentPrincipal,
      profitAmount: installmentProfit,
      totalDue: installmentTotal,
      balanceAfter: Math.max(0, balance),
    })
  }

  return {
    principalAmount: principal,
    profitAmount,
    totalRepayable,
    monthlyInstallment,
    schedule,
  }
}

/**
 * Calculate a conventional (reducing-balance) amortization schedule.
 *
 * Uses the standard annuity formula:
 *   monthlyRate = annualRate / 12
 *   payment = P × (r(1+r)^n) / ((1+r)^n - 1)
 *
 * @param principal       - Loan amount (JOD)
 * @param annualRate      - Annual interest rate as decimal (e.g., 0.14 = 14%)
 * @param termMonths      - Loan term in months
 * @param startDate       - Disbursement date
 */
export function calculateAmortizationSchedule(
  principal: number,
  annualRate: number,
  termMonths: number,
  startDate: Date = new Date()
): ConventionalResult {
  const monthlyRate = annualRate / 12

  let monthlyPayment: number
  if (monthlyRate === 0) {
    monthlyPayment = round3(principal / termMonths)
  } else {
    const factor = Math.pow(1 + monthlyRate, termMonths)
    monthlyPayment = round3((principal * (monthlyRate * factor)) / (factor - 1))
  }

  const schedule: Installment[] = []
  let balance = principal
  let totalInterest = 0

  for (let i = 1; i <= termMonths; i++) {
    const dueDate = addMonths(startDate, i)
    const interestPortion = round3(balance * monthlyRate)
    const principalPortion = round3(Math.min(monthlyPayment - interestPortion, balance))

    // Last installment clears remaining balance
    const isLast = i === termMonths
    const totalDue = isLast ? round3(balance + interestPortion) : monthlyPayment
    const actualPrincipal = isLast ? balance : principalPortion
    const actualInterest = round3(totalDue - actualPrincipal)

    balance = round3(balance - actualPrincipal)
    totalInterest = round3(totalInterest + actualInterest)

    schedule.push({
      installmentNumber: i,
      dueDate,
      principalAmount: actualPrincipal,
      profitAmount: actualInterest,
      totalDue,
      balanceAfter: Math.max(0, balance),
    })
  }

  const totalRepayable = round3(principal + totalInterest)

  return {
    principalAmount: principal,
    totalInterest,
    totalRepayable,
    monthlyInstallment: monthlyPayment,
    schedule,
  }
}

// ── Helpers ──────────────────────────────────────────────────────────────────

function round3(value: number): number {
  return Math.round(value * 1000) / 1000
}

function addMonths(date: Date, months: number): Date {
  const result = new Date(date)
  result.setMonth(result.getMonth() + months)
  return result
}
