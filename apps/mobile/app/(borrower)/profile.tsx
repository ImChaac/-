import { useEffect, useState } from 'react'
import { View, Text, TouchableOpacity, StyleSheet, Alert } from 'react-native'
import { router } from 'expo-router'
import { getUser, clearSession } from '@/lib/auth'
import { t } from '@/lib/i18n'
import type { SessionUser } from '@/lib/auth'

export default function ProfileScreen() {
  const [user, setUser] = useState<SessionUser | null>(null)

  useEffect(() => {
    getUser().then(setUser)
  }, [])

  async function handleSignOut() {
    Alert.alert(
      'تسجيل الخروج',
      'هل تريد تسجيل الخروج؟',
      [
        { text: 'إلغاء', style: 'cancel' },
        {
          text: 'خروج',
          style: 'destructive',
          onPress: async () => {
            await clearSession()
            router.replace('/(auth)/login')
          },
        },
      ]
    )
  }

  return (
    <View style={styles.container}>
      {/* Avatar */}
      <View style={styles.avatarContainer}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{user?.name?.charAt(0) ?? '؟'}</Text>
        </View>
        <Text style={styles.name}>{user?.name}</Text>
        {user?.nameEn && <Text style={styles.nameEn}>{user.nameEn}</Text>}
        <Text style={styles.email}>{user?.email}</Text>
      </View>

      {/* Info */}
      <View style={styles.card}>
        <View style={styles.row}>
          <Text style={styles.label}>الدور</Text>
          <Text style={styles.value}>
            {user?.role === 'BORROWER' ? 'مقترض'
              : user?.role === 'LOAN_OFFICER' ? 'موظف تمويل'
              : 'مدير'}
          </Text>
        </View>
        <View style={[styles.row, { borderTopWidth: 1, borderTopColor: '#f3f4f6' }]}>
          <Text style={styles.label}>اللغة</Text>
          <Text style={styles.value}>{user?.preferredLanguage === 'ar' ? 'العربية' : 'English'}</Text>
        </View>
      </View>

      <TouchableOpacity style={styles.signOutButton} onPress={handleSignOut}>
        <Text style={styles.signOutText}>تسجيل الخروج</Text>
      </TouchableOpacity>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f9fafb', padding: 20 },
  avatarContainer: { alignItems: 'center', marginBottom: 24 },
  avatar: {
    width: 72, height: 72, borderRadius: 36,
    backgroundColor: '#dbeafe', justifyContent: 'center', alignItems: 'center', marginBottom: 12,
  },
  avatarText: { fontSize: 28, fontWeight: '700', color: '#1d4ed8' },
  name: { fontSize: 20, fontWeight: '700', color: '#111827' },
  nameEn: { fontSize: 14, color: '#6b7280', marginTop: 2 },
  email: { fontSize: 13, color: '#6b7280', marginTop: 4 },
  card: {
    backgroundColor: '#fff', borderRadius: 14, borderWidth: 1, borderColor: '#e5e7eb', marginBottom: 16,
  },
  row: { flexDirection: 'row', justifyContent: 'space-between', padding: 16 },
  label: { fontSize: 13, color: '#6b7280' },
  value: { fontSize: 13, fontWeight: '600', color: '#111827' },
  signOutButton: {
    backgroundColor: '#fee2e2', borderRadius: 12, padding: 16, alignItems: 'center',
  },
  signOutText: { color: '#dc2626', fontSize: 15, fontWeight: '600' },
})
