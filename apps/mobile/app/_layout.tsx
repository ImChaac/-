import { useEffect, useState } from 'react'
import { Stack } from 'expo-router'
import { StatusBar } from 'expo-status-bar'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { getUser } from '@/lib/auth'
import { setLocale } from '@/lib/i18n'
import type { SessionUser } from '@/lib/auth'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 30_000,
    },
  },
})

export default function RootLayout() {
  const [ready, setReady] = useState(false)

  useEffect(() => {
    async function init() {
      const user = await getUser()
      if (user) {
        setLocale(user.preferredLanguage as 'ar' | 'en')
      } else {
        setLocale('ar')
      }
      setReady(true)
    }
    init()
  }, [])

  if (!ready) return null

  return (
    <QueryClientProvider client={queryClient}>
      <StatusBar style="light" />
      <Stack screenOptions={{ headerShown: false }} />
    </QueryClientProvider>
  )
}
