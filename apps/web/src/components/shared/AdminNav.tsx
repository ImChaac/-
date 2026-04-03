'use client'

import { useTranslations } from 'next-intl'
import { Link, usePathname } from '@/i18n/navigation'
import { signOut } from 'next-auth/react'
import { LanguageSwitcher } from './LanguageSwitcher'

interface Props {
  locale: string
  userName: string
  role: string
}

export function AdminNav({ locale, userName, role }: Props) {
  const t = useTranslations('admin')
  const pathname = usePathname()

  const links = [
    { href: '/admin/dashboard', label: t('dashboard'), icon: '⊞' },
    { href: '/admin/applications', label: t('applications'), icon: '📋' },
    { href: '/admin/loans', label: t('loans'), icon: '💰' },
    { href: '/admin/repayments', label: t('repayments'), icon: '💳' },
    { href: '/admin/users', label: t('users'), icon: '👥' },
    { href: '/admin/products', label: t('products'), icon: '📦' },
  ]

  return (
    <aside className="w-64 bg-white border-e border-gray-200 flex flex-col shadow-sm">
      <div className="p-6 border-b border-gray-100">
        <h1 className="text-2xl font-bold text-blue-700">حوش</h1>
        <p className="text-xs text-gray-500 mt-0.5">{userName}</p>
        <span className="text-xs bg-blue-50 text-blue-700 px-2 py-0.5 rounded-full mt-1 inline-block">
          {role === 'SUPER_ADMIN' ? 'مدير عام' : role === 'ADMIN' ? 'مدير' : 'موظف تمويل'}
        </span>
      </div>

      <nav className="flex-1 p-4 space-y-1">
        {links.map((link) => {
          const active = pathname.startsWith(link.href)
          return (
            <Link
              key={link.href}
              href={link.href as any}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition ${
                active ? 'bg-blue-50 text-blue-700' : 'text-gray-700 hover:bg-gray-50'
              }`}
            >
              <span>{link.icon}</span>
              {link.label}
            </Link>
          )
        })}
      </nav>

      <div className="p-4 border-t border-gray-100 space-y-2">
        <LanguageSwitcher />
        <button
          onClick={() => signOut({ callbackUrl: `/${locale}/login` })}
          className="w-full text-start px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg transition font-medium"
        >
          تسجيل الخروج
        </button>
      </div>
    </aside>
  )
}
