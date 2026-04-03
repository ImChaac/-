import { PrismaClient } from '@prisma/client'

const globalForPrisma = globalThis as unknown as { prisma: PrismaClient }

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error'],
  })

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma

export { PrismaClient } from '@prisma/client'
export type {
  User,
  LoanProduct,
  LoanApplication,
  ApplicationStatusHistory,
  Loan,
  RepaymentSchedule,
  Payment,
  Document,
  AuditLog,
  Session,
  UserRole,
  UserStatus,
  LoanType,
  ApplicationStatus,
  LoanStatus,
  InstallmentStatus,
  PaymentMethod,
  DocumentType,
} from '@prisma/client'

export { prisma as db }
