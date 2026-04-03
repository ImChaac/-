import { NextRequest, NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { z } from 'zod'
import { db } from '@/lib/db'

const registerSchema = z.object({
  email: z.string().email(),
  nameAr: z.string().min(2),
  nameEn: z.string().optional(),
  phone: z.string().optional(),
  nationalId: z.string().optional(),
  password: z.string().min(8),
  confirmPassword: z.string(),
  governorate: z.string().optional(),
  employmentStatus: z.string().optional(),
  monthlyIncome: z.string().optional(),
})

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const parsed = registerSchema.safeParse(body)

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Validation failed', details: parsed.error.flatten().fieldErrors },
        { status: 422 }
      )
    }

    const { email, nameAr, nameEn, phone, nationalId, password, confirmPassword, governorate, employmentStatus, monthlyIncome } = parsed.data

    if (password !== confirmPassword) {
      return NextResponse.json({ error: 'Passwords do not match' }, { status: 422 })
    }

    const existing = await db.user.findFirst({
      where: {
        OR: [
          { email },
          ...(phone ? [{ phone }] : []),
          ...(nationalId ? [{ nationalId }] : []),
        ],
      },
    })

    if (existing) {
      return NextResponse.json({ error: 'User already exists with this email, phone, or national ID' }, { status: 409 })
    }

    const passwordHash = await bcrypt.hash(password, 12)

    const user = await db.user.create({
      data: {
        email,
        nameAr,
        nameEn,
        phone,
        nationalId,
        passwordHash,
        governorate,
        employmentStatus,
        monthlyIncome: monthlyIncome ? parseFloat(monthlyIncome) : undefined,
        role: 'BORROWER',
        status: 'ACTIVE', // Auto-activate for now; add email verification later
        emailVerifiedAt: new Date(),
      },
      select: { id: true, email: true, nameAr: true, role: true },
    })

    return NextResponse.json({ data: user }, { status: 201 })
  } catch (error) {
    console.error('Register error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
