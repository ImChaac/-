import { useEffect } from 'react'
import { router } from 'expo-router'
import { getUser } from '@/lib/auth'
import { isAdmin } from '@/lib/auth'
import { View, ActivityIndicator } from 'react-native'

export default function IndexScreen() {
  useEffect(() => {
    async function redirect() {
      const user = await getUser()
      if (!user) {
        router.replace('/(auth)/login')
      } else if (isAdmin(user.role)) {
        router.replace('/(admin)/dashboard')
      } else {
        router.replace('/(borrower)/home')
      }
    }
    redirect()
  }, [])

  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#eff6ff' }}>
      <ActivityIndicator size="large" color="#1d4ed8" />
    </View>
  )
}
