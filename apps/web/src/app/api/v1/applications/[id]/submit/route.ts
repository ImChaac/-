import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireAuth } from '@/lib/api-helpers'

export async function POST(_: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { session, error } = await requireAuth()
  if (error) return error

  const { id } = await params
  const userId = session!.user!.id as string

  const application = await db.loanApplication.findUnique({ where: { id } })
  if (!application) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  if (application.borrowerId !== userId) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  if (application.status !== 'DRAFT') {
    return NextResponse.json({ error: 'Only draft applications can be submitted' }, { status: 400 })
  }

  const updated = await db.loanApplication.update({
    where: { id },
    data: {
      status: 'SUBMITTED',
      submittedAt: new Date(),
      statusHistory: {
        create: {
          fromStatus: 'DRAFT',
          toStatus: 'SUBMITTED',
          changedById: userId,
        },
      },
    },
  })

  return NextResponse.json({ data: updated })
}
