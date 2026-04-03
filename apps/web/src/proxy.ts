import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import createIntlMiddleware from 'next-intl/middleware'
import { routing } from './i18n/routing'
import { auth } from './lib/auth'

const intlMiddleware = createIntlMiddleware(routing)

// Routes that require authentication
const protectedRoutes = ['/dashboard', '/apply', '/applications', '/loans', '/profile']
const adminRoutes = ['/admin']
const authRoutes = ['/login', '/register', '/forgot-password']

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl

  // Strip locale prefix for route matching
  const pathnameWithoutLocale = pathname.replace(/^\/(ar|en)/, '') || '/'

  const isProtected = protectedRoutes.some((r) => pathnameWithoutLocale.startsWith(r))
  const isAdmin = adminRoutes.some((r) => pathnameWithoutLocale.startsWith(r))
  const isAuth = authRoutes.some((r) => pathnameWithoutLocale.startsWith(r))

  if (isProtected || isAdmin) {
    const session = await auth()

    if (!session) {
      const locale = pathname.match(/^\/(ar|en)/)?.[1] ?? 'ar'
      return NextResponse.redirect(new URL(`/${locale}/login`, request.url))
    }

    if (isAdmin && !['ADMIN', 'SUPER_ADMIN', 'LOAN_OFFICER'].includes((session.user as any).role)) {
      const locale = pathname.match(/^\/(ar|en)/)?.[1] ?? 'ar'
      return NextResponse.redirect(new URL(`/${locale}/dashboard`, request.url))
    }
  }

  if (isAuth) {
    const session = await auth()
    if (session) {
      const locale = pathname.match(/^\/(ar|en)/)?.[1] ?? 'ar'
      const role = (session.user as any).role
      const redirect = ['ADMIN', 'SUPER_ADMIN', 'LOAN_OFFICER'].includes(role)
        ? `/${locale}/admin/dashboard`
        : `/${locale}/dashboard`
      return NextResponse.redirect(new URL(redirect, request.url))
    }
  }

  return intlMiddleware(request)
}

export const config = {
  matcher: ['/((?!api|_next|_vercel|.*\\..*).*)'],
}
