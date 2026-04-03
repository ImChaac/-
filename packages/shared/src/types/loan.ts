export enum LoanType {
  MURABAHA = 'MURABAHA',
  IJARA = 'IJARA',
  CONVENTIONAL = 'CONVENTIONAL',
}

export enum ApplicationStatus {
  DRAFT = 'DRAFT',
  SUBMITTED = 'SUBMITTED',
  UNDER_REVIEW = 'UNDER_REVIEW',
  ADDITIONAL_DOCS_REQUIRED = 'ADDITIONAL_DOCS_REQUIRED',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
  CANCELLED = 'CANCELLED',
}

export enum LoanStatus {
  PENDING_DISBURSEMENT = 'PENDING_DISBURSEMENT',
  ACTIVE = 'ACTIVE',
  PARTIALLY_PAID = 'PARTIALLY_PAID',
  FULLY_PAID = 'FULLY_PAID',
  DEFAULTED = 'DEFAULTED',
  WRITTEN_OFF = 'WRITTEN_OFF',
}

export enum InstallmentStatus {
  PENDING = 'PENDING',
  PAID = 'PAID',
  PARTIALLY_PAID = 'PARTIALLY_PAID',
  OVERDUE = 'OVERDUE',
  WAIVED = 'WAIVED',
}

export enum PaymentMethod {
  BANK_TRANSFER = 'BANK_TRANSFER',
  CASH = 'CASH',
  CLIQ = 'CLIQ',
  MOBILE_WALLET = 'MOBILE_WALLET',
  CHECK = 'CHECK',
}

export enum DocumentType {
  NATIONAL_ID = 'NATIONAL_ID',
  SALARY_CERTIFICATE = 'SALARY_CERTIFICATE',
  BANK_STATEMENT = 'BANK_STATEMENT',
  BUSINESS_LICENSE = 'BUSINESS_LICENSE',
  PROPERTY_DEED = 'PROPERTY_DEED',
  OTHER = 'OTHER',
}

// Arabic labels for enums used in UI
export const ApplicationStatusLabels: Record<ApplicationStatus, { ar: string; en: string }> = {
  [ApplicationStatus.DRAFT]: { ar: 'مسودة', en: 'Draft' },
  [ApplicationStatus.SUBMITTED]: { ar: 'مقدّمة', en: 'Submitted' },
  [ApplicationStatus.UNDER_REVIEW]: { ar: 'قيد المراجعة', en: 'Under Review' },
  [ApplicationStatus.ADDITIONAL_DOCS_REQUIRED]: {
    ar: 'مستندات إضافية مطلوبة',
    en: 'Additional Documents Required',
  },
  [ApplicationStatus.APPROVED]: { ar: 'مقبولة', en: 'Approved' },
  [ApplicationStatus.REJECTED]: { ar: 'مرفوضة', en: 'Rejected' },
  [ApplicationStatus.CANCELLED]: { ar: 'ملغاة', en: 'Cancelled' },
}

export const LoanStatusLabels: Record<LoanStatus, { ar: string; en: string }> = {
  [LoanStatus.PENDING_DISBURSEMENT]: { ar: 'في انتظار الصرف', en: 'Pending Disbursement' },
  [LoanStatus.ACTIVE]: { ar: 'نشط', en: 'Active' },
  [LoanStatus.PARTIALLY_PAID]: { ar: 'مسدَّد جزئياً', en: 'Partially Paid' },
  [LoanStatus.FULLY_PAID]: { ar: 'مسدَّد بالكامل', en: 'Fully Paid' },
  [LoanStatus.DEFAULTED]: { ar: 'متعثر', en: 'Defaulted' },
  [LoanStatus.WRITTEN_OFF]: { ar: 'مشطوب', en: 'Written Off' },
}

export const LoanTypeLabels: Record<LoanType, { ar: string; en: string }> = {
  [LoanType.MURABAHA]: { ar: 'مرابحة', en: 'Murabaha' },
  [LoanType.IJARA]: { ar: 'إجارة', en: 'Ijara' },
  [LoanType.CONVENTIONAL]: { ar: 'تقليدي', en: 'Conventional' },
}

export const PaymentMethodLabels: Record<PaymentMethod, { ar: string; en: string }> = {
  [PaymentMethod.BANK_TRANSFER]: { ar: 'تحويل بنكي', en: 'Bank Transfer' },
  [PaymentMethod.CASH]: { ar: 'نقداً', en: 'Cash' },
  [PaymentMethod.CLIQ]: { ar: 'كليك', en: 'CliQ' },
  [PaymentMethod.MOBILE_WALLET]: { ar: 'محفظة إلكترونية', en: 'Mobile Wallet' },
  [PaymentMethod.CHECK]: { ar: 'شيك', en: 'Check' },
}
