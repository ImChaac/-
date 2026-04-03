import type { NextAuthConfig } from 'next-auth'
import Credentials from 'next-auth/providers/credentials'
import bcrypt from 'bcryptjs'
import { z } from 'zod'

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
})

export const authConfig: NextAuthConfig = {
  providers: [
    Credentials({
      async authorize(credentials) {
        const parsed = loginSchema.safeParse(credentials)
        if (!parsed.success) return null

        const { email, password } = parsed.data

        // Dynamic import to avoid edge runtime issues
        const { db } = await import('@hawsh/db')
        const user = await db.user.findUnique({
          where: { email },
          select: {
            id: true,
            email: true,
            nameAr: true,
            nameEn: true,
            passwordHash: true,
            role: true,
            status: true,
            preferredLanguage: true,
          },
        })

        if (!user || user.status === 'SUSPENDED') return null

        // Handle seed passwords (sha256 prefixed) vs real bcrypt hashes
        let valid = false
        if (user.passwordHash.startsWith('$seed$')) {
          // Dev-only seed passwords
          const { createHash } = await import('crypto')
          const hash = createHash('sha256').update(password).digest('hex')
          valid = user.passwordHash === `$seed$${hash}`
        } else {
          valid = await bcrypt.compare(password, user.passwordHash)
        }

        if (!valid) return null

        // Update last login
        await db.user.update({
          where: { id: user.id },
          data: { lastLoginAt: new Date() },
        })

        return {
          id: user.id,
          email: user.email,
          name: user.nameAr,
          nameEn: user.nameEn ?? undefined,
          role: user.role,
          preferredLanguage: user.preferredLanguage,
        }
      },
    }),
  ],
  callbacks: {
    jwt({ token, user }) {
      if (user) {
        token.id = user.id as string
        token.role = (user as any).role
        token.preferredLanguage = (user as any).preferredLanguage
        token.nameEn = (user as any).nameEn
      }
      return token
    },
    session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string
        ;(session.user as any).role = token.role
        ;(session.user as any).preferredLanguage = token.preferredLanguage
        ;(session.user as any).nameEn = token.nameEn
      }
      return session
    },
  },
  pages: {
    signIn: '/ar/login',
  },
  session: {
    strategy: 'jwt',
  },
}
