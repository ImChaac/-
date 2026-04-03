import { auth } from '@/lib/auth'
import { NextResponse } from 'next/server'
import type { UserRole } from '@hawsh/shared'

export async function requireAuth(allowedRoles?: UserRole[]) {
  const session = await auth()
  if (!session?.user) {
    return { session: null, error: NextResponse.json({ error: 'Unauthorized' }, { status: 401 }) }
  }

  const role = (session.user as any).role as UserRole
  if (allowedRoles && !allowedRoles.includes(role)) {
    return { session: null, error: NextResponse.json({ error: 'Forbidden' }, { status: 403 }) }
  }

  return { session, error: null }
}

export function generateRef(prefix: string, counter: number): string {
  const year = new Date().getFullYear()
  return `${prefix}-${year}-${String(counter).padStart(5, '0')}`
}

export function paginate<T>(items: T[], page: number, pageSize: number) {
  const total = items.length
  const offset = (page - 1) * pageSize
  return {
    data: items.slice(offset, offset + pageSize),
    pagination: {
      total,
      page,
      pageSize,
      totalPages: Math.ceil(total / pageSize),
    },
  }
}
