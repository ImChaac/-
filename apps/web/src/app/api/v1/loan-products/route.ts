import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { db } from '@/lib/db'
import { requireAuth } from '@/lib/api-helpers'

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const type = searchParams.get('type')
  const activeOnly = searchParams.get('activeOnly') !== 'false'

  const products = await db.loanProduct.findMany({
    where: {
      ...(activeOnly ? { isActive: true } : {}),
      ...(type ? { loanType: type as any } : {}),
    },
    orderBy: { createdAt: 'asc' },
  })

  return NextResponse.json({ data: products })
}

const createProductSchema = z.object({
  code: z.string().min(1),
  nameAr: z.string().min(1),
  nameEn: z.string().min(1),
  descriptionAr: z.string().optional(),
  descriptionEn: z.string().optional(),
  loanType: z.enum(['MURABAHA', 'IJARA', 'CONVENTIONAL']),
  minAmount: z.number().positive(),
  maxAmount: z.number().positive(),
  minTermMonths: z.number().int().positive(),
  maxTermMonths: z.number().int().positive(),
  profitRate: z.number().min(0).max(1),
  annualInterestRate: z.number().min(0).max(1).optional(),
  requiresAssetDetails: z.boolean().optional(),
  processingFeeRate: z.number().min(0).max(1).optional(),
  earlyRepaymentPenalty: z.number().min(0).max(1).optional(),
})

export async function POST(request: NextRequest) {
  const { session, error } = await requireAuth(['ADMIN', 'SUPER_ADMIN'])
  if (error) return error

  const body = await request.json()
  const parsed = createProductSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: 'Validation failed', details: parsed.error.flatten().fieldErrors }, { status: 422 })
  }

  const product = await db.loanProduct.create({ data: parsed.data as any })
  return NextResponse.json({ data: product }, { status: 201 })
}
