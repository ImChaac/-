import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireAuth } from '@/lib/api-helpers'

export async function GET(_: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const product = await db.loanProduct.findUnique({ where: { id } })
  if (!product) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  return NextResponse.json({ data: product })
}

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { error } = await requireAuth(['ADMIN', 'SUPER_ADMIN'])
  if (error) return error

  const { id } = await params
  const body = await request.json()

  const product = await db.loanProduct.update({
    where: { id },
    data: body,
  })

  return NextResponse.json({ data: product })
}
