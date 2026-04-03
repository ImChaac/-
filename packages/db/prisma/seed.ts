import { PrismaClient, LoanType } from '@prisma/client'
import { createHash } from 'crypto'

const prisma = new PrismaClient()

// Simple bcrypt-like hash for seeding (use bcrypt in production)
function hashPassword(password: string): string {
  // In production use bcrypt with cost factor 12
  // For seed we use a placeholder — replace before deploying
  return `$seed$${createHash('sha256').update(password).digest('hex')}`
}

async function main() {
  console.log('Seeding database...')

  // ── Super Admin ─────────────────────────────────────────────────────────────
  const admin = await prisma.user.upsert({
    where: { email: 'admin@hawsh.jo' },
    update: {},
    create: {
      email: 'admin@hawsh.jo',
      nameAr: 'مدير النظام',
      nameEn: 'System Admin',
      passwordHash: hashPassword('Hawsh@Admin123!'),
      role: 'SUPER_ADMIN',
      status: 'ACTIVE',
      emailVerifiedAt: new Date(),
      preferredLanguage: 'ar',
    },
  })
  console.log(`Created admin: ${admin.email}`)

  // ── Loan Officer ─────────────────────────────────────────────────────────────
  const officer = await prisma.user.upsert({
    where: { email: 'officer@hawsh.jo' },
    update: {},
    create: {
      email: 'officer@hawsh.jo',
      nameAr: 'أحمد الخالد',
      nameEn: 'Ahmad Al-Khalid',
      passwordHash: hashPassword('Hawsh@Officer123!'),
      role: 'LOAN_OFFICER',
      status: 'ACTIVE',
      emailVerifiedAt: new Date(),
      preferredLanguage: 'ar',
      governorate: 'Amman',
    },
  })
  console.log(`Created loan officer: ${officer.email}`)

  // ── Demo Borrower ─────────────────────────────────────────────────────────────
  const borrower = await prisma.user.upsert({
    where: { email: 'borrower@hawsh.jo' },
    update: {},
    create: {
      email: 'borrower@hawsh.jo',
      nameAr: 'سارة المصري',
      nameEn: 'Sara Al-Masri',
      phone: '+962791234567',
      nationalId: '9876543210',
      passwordHash: hashPassword('Hawsh@Borrower123!'),
      role: 'BORROWER',
      status: 'ACTIVE',
      emailVerifiedAt: new Date(),
      preferredLanguage: 'ar',
      governorate: 'Amman',
      employmentStatus: 'employed',
      employerName: 'شركة الأردن للتجارة',
      monthlyIncome: 800.0,
    },
  })
  console.log(`Created borrower: ${borrower.email}`)

  // ── Loan Products ─────────────────────────────────────────────────────────────

  // Murabaha: Personal Finance
  await prisma.loanProduct.upsert({
    where: { code: 'MUR-PERSONAL-001' },
    update: {},
    create: {
      code: 'MUR-PERSONAL-001',
      nameAr: 'تمويل شخصي - مرابحة',
      nameEn: 'Personal Finance - Murabaha',
      descriptionAr:
        'تمويل شخصي متوافق مع أحكام الشريعة الإسلامية، بهامش ربح ثابت ومعلوم مسبقاً',
      descriptionEn:
        'Sharia-compliant personal finance with a fixed, pre-disclosed profit margin',
      loanType: LoanType.MURABAHA,
      minAmount: 500.0,
      maxAmount: 10000.0,
      minTermMonths: 6,
      maxTermMonths: 36,
      profitRate: 0.085,
      processingFeeRate: 0.01,
      earlyRepaymentPenalty: 0.0,
      isActive: true,
    },
  })

  // Murabaha: SME Finance
  await prisma.loanProduct.upsert({
    where: { code: 'MUR-SME-001' },
    update: {},
    create: {
      code: 'MUR-SME-001',
      nameAr: 'تمويل المشاريع الصغيرة - مرابحة',
      nameEn: 'SME Finance - Murabaha',
      descriptionAr: 'تمويل المشاريع الصغيرة والمتوسطة بصيغة المرابحة لشراء الأصول',
      descriptionEn: 'Asset-backed financing for small and medium enterprises using Murabaha',
      loanType: LoanType.MURABAHA,
      minAmount: 1000.0,
      maxAmount: 50000.0,
      minTermMonths: 12,
      maxTermMonths: 60,
      profitRate: 0.09,
      requiresAssetDetails: true,
      processingFeeRate: 0.015,
      earlyRepaymentPenalty: 0.0,
      isActive: true,
    },
  })

  // Conventional: Personal Loan
  await prisma.loanProduct.upsert({
    where: { code: 'CONV-PERSONAL-001' },
    update: {},
    create: {
      code: 'CONV-PERSONAL-001',
      nameAr: 'قرض شخصي - تقليدي',
      nameEn: 'Personal Loan - Conventional',
      descriptionAr: 'قرض شخصي بفائدة سنوية ثابتة مع جدول سداد منتظم',
      descriptionEn: 'Personal loan with a fixed annual interest rate and regular repayment schedule',
      loanType: LoanType.CONVENTIONAL,
      minAmount: 200.0,
      maxAmount: 15000.0,
      minTermMonths: 3,
      maxTermMonths: 48,
      profitRate: 0.14,
      annualInterestRate: 0.14,
      processingFeeRate: 0.01,
      earlyRepaymentPenalty: 0.02,
      isActive: true,
    },
  })

  // Conventional: Micro Business Loan
  await prisma.loanProduct.upsert({
    where: { code: 'CONV-MICRO-001' },
    update: {},
    create: {
      code: 'CONV-MICRO-001',
      nameAr: 'تمويل متناهي الصغر - تقليدي',
      nameEn: 'Micro Business Loan - Conventional',
      descriptionAr: 'تمويل صغير للأنشطة التجارية الصغيرة والحرف اليدوية',
      descriptionEn: 'Small financing for micro-businesses and artisans',
      loanType: LoanType.CONVENTIONAL,
      minAmount: 100.0,
      maxAmount: 3000.0,
      minTermMonths: 3,
      maxTermMonths: 24,
      profitRate: 0.18,
      annualInterestRate: 0.18,
      processingFeeRate: 0.0,
      earlyRepaymentPenalty: 0.0,
      isActive: true,
    },
  })

  console.log('Loan products created.')
  console.log('\nSeed complete!')
  console.log('\nDemo credentials:')
  console.log('  Admin:        admin@hawsh.jo    / Hawsh@Admin123!')
  console.log('  Loan Officer: officer@hawsh.jo  / Hawsh@Officer123!')
  console.log('  Borrower:     borrower@hawsh.jo / Hawsh@Borrower123!')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
