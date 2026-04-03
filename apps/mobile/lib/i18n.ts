import { I18nManager } from 'react-native'

export type Locale = 'ar' | 'en'

// Simple flat translation store
const translations: Record<Locale, Record<string, string>> = {
  ar: {
    'app.name': 'حوش',
    'nav.dashboard': 'لوحة التحكم',
    'nav.applications': 'طلباتي',
    'nav.loans': 'قروضي',
    'nav.apply': 'تقدّم بطلب',
    'nav.profile': 'ملفي الشخصي',
    'auth.email': 'البريد الإلكتروني',
    'auth.password': 'كلمة المرور',
    'auth.signIn': 'تسجيل الدخول',
    'auth.signUp': 'إنشاء حساب',
    'loan.amount': 'المبلغ',
    'loan.term': 'المدة',
    'loan.monthlyInstallment': 'القسط الشهري',
    'loan.totalRepayable': 'إجمالي المبلغ',
    'loan.status': 'الحالة',
    'common.loading': 'جارٍ التحميل...',
    'common.months': 'أشهر',
    'common.noData': 'لا توجد بيانات',
    'common.back': 'رجوع',
    'common.submit': 'إرسال',
    'common.approve': 'قبول',
    'common.reject': 'رفض',
    'common.currency': 'د.أ',
    'errors.invalidCredentials': 'البريد الإلكتروني أو كلمة المرور غير صحيحة',
    'errors.serverError': 'حدث خطأ، يرجى المحاولة مرة أخرى',
    'loanStatus.PENDING_DISBURSEMENT': 'في انتظار الصرف',
    'loanStatus.ACTIVE': 'نشط',
    'loanStatus.FULLY_PAID': 'مسدَّد',
    'loanStatus.DEFAULTED': 'متعثر',
    'appStatus.DRAFT': 'مسودة',
    'appStatus.SUBMITTED': 'مقدّمة',
    'appStatus.UNDER_REVIEW': 'قيد المراجعة',
    'appStatus.APPROVED': 'مقبولة',
    'appStatus.REJECTED': 'مرفوضة',
    'payment.CASH': 'نقداً',
    'payment.CLIQ': 'كليك',
    'payment.BANK_TRANSFER': 'تحويل بنكي',
  },
  en: {
    'app.name': 'Hawsh',
    'nav.dashboard': 'Dashboard',
    'nav.applications': 'Applications',
    'nav.loans': 'Loans',
    'nav.apply': 'Apply',
    'nav.profile': 'Profile',
    'auth.email': 'Email',
    'auth.password': 'Password',
    'auth.signIn': 'Sign In',
    'auth.signUp': 'Create Account',
    'loan.amount': 'Amount',
    'loan.term': 'Term',
    'loan.monthlyInstallment': 'Monthly Installment',
    'loan.totalRepayable': 'Total Repayable',
    'loan.status': 'Status',
    'common.loading': 'Loading...',
    'common.months': 'months',
    'common.noData': 'No data available',
    'common.back': 'Back',
    'common.submit': 'Submit',
    'common.approve': 'Approve',
    'common.reject': 'Reject',
    'common.currency': 'JOD',
    'errors.invalidCredentials': 'Invalid email or password',
    'errors.serverError': 'An error occurred, please try again',
    'loanStatus.PENDING_DISBURSEMENT': 'Pending Disbursement',
    'loanStatus.ACTIVE': 'Active',
    'loanStatus.FULLY_PAID': 'Fully Paid',
    'loanStatus.DEFAULTED': 'Defaulted',
    'appStatus.DRAFT': 'Draft',
    'appStatus.SUBMITTED': 'Submitted',
    'appStatus.UNDER_REVIEW': 'Under Review',
    'appStatus.APPROVED': 'Approved',
    'appStatus.REJECTED': 'Rejected',
    'payment.CASH': 'Cash',
    'payment.CLIQ': 'CliQ',
    'payment.BANK_TRANSFER': 'Bank Transfer',
  },
}

let currentLocale: Locale = 'ar'

export function setLocale(locale: Locale) {
  currentLocale = locale
  I18nManager.forceRTL(locale === 'ar')
}

export function getLocale(): Locale {
  return currentLocale
}

export function t(key: string): string {
  return translations[currentLocale][key] ?? translations['en'][key] ?? key
}

export function isRTL(): boolean {
  return currentLocale === 'ar'
}
