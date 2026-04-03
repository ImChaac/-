import type { NextConfig } from 'next'
import createNextIntlPlugin from 'next-intl/plugin'

const withNextIntl = createNextIntlPlugin('./src/i18n/request.ts')

const nextConfig: NextConfig = {
  transpilePackages: ['@hawsh/shared', '@hawsh/db'],
  serverExternalPackages: ['@prisma/client', 'bcryptjs'],
  turbopack: {
    root: '/home/user/-',
  },
}

export default withNextIntl(nextConfig)
