import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireAuth } from '@/lib/api-helpers'

export async function GET(_: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { session, error } = await requireAuth()
  if (error) return error

  const { id } = await params
  const userId = session!.user!.id as string
  const role = (session!.user as any).role
  const isAdmin = ['ADMIN', 'SUPER_ADMIN', 'LOAN_OFFICER'].includes(role)

  const application = await db.loanApplication.findUnique({
    where: { id },
    include: {
      borrower: { select: { id: true, nameAr: true, nameEn: true, email: true, phone: true, governorate: true } },
      product: true,
      documents: true,
      statusHistory: { orderBy: { createdAt: 'asc' } },
      loan: true,
    },
  })

  if (!application) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  if (!isAdmin && application.borrowerId !== userId) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  return NextResponse.json({ data: application })
}

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { session, error } = await requireAuth()
  if (error) return error

  const { id } = await params
  const userId = session!.user!.id as string
  const body = await request.json()

  const application = await db.loanApplication.findUnique({ where: { id } })
  if (!application) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  if (application.borrowerId !== userId) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  if (application.status !== 'DRAFT') {
    return NextResponse.json({ error: 'Only draft applications can be edited' }, { status: 400 })
  }

  const updated = await db.loanApplication.update({
    where: { id },
    data: body,
  })

  return NextResponse.json({ data: updated })
}
