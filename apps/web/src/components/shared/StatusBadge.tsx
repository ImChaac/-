import type { ApplicationStatus, LoanStatus, InstallmentStatus } from '@hawsh/shared'

const applicationColors: Record<ApplicationStatus, string> = {
  DRAFT: 'bg-gray-100 text-gray-700',
  SUBMITTED: 'bg-blue-100 text-blue-700',
  UNDER_REVIEW: 'bg-yellow-100 text-yellow-700',
  ADDITIONAL_DOCS_REQUIRED: 'bg-orange-100 text-orange-700',
  APPROVED: 'bg-green-100 text-green-700',
  REJECTED: 'bg-red-100 text-red-700',
  CANCELLED: 'bg-gray-100 text-gray-500',
}

const loanColors: Record<LoanStatus, string> = {
  PENDING_DISBURSEMENT: 'bg-yellow-100 text-yellow-700',
  ACTIVE: 'bg-green-100 text-green-700',
  PARTIALLY_PAID: 'bg-blue-100 text-blue-700',
  FULLY_PAID: 'bg-emerald-100 text-emerald-700',
  DEFAULTED: 'bg-red-100 text-red-700',
  WRITTEN_OFF: 'bg-gray-100 text-gray-500',
}

const installmentColors: Record<InstallmentStatus, string> = {
  PENDING: 'bg-gray-100 text-gray-700',
  PAID: 'bg-green-100 text-green-700',
  PARTIALLY_PAID: 'bg-blue-100 text-blue-700',
  OVERDUE: 'bg-red-100 text-red-700',
  WAIVED: 'bg-purple-100 text-purple-700',
}

interface Props {
  status: string
  type: 'application' | 'loan' | 'installment'
  label: string
}

export function StatusBadge({ status, type, label }: Props) {
  let colorClass = 'bg-gray-100 text-gray-700'

  if (type === 'application') {
    colorClass = applicationColors[status as ApplicationStatus] ?? colorClass
  } else if (type === 'loan') {
    colorClass = loanColors[status as LoanStatus] ?? colorClass
  } else if (type === 'installment') {
    colorClass = installmentColors[status as InstallmentStatus] ?? colorClass
  }

  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${colorClass}`}>
      {label}
    </span>
  )
}
