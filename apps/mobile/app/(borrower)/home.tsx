import { useEffect, useState } from 'react'
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native'
import { router } from 'expo-router'
import { getUser, clearSession } from '@/lib/auth'
import { getLoans } from '@/lib/api'
import { formatJOD } from '@hawsh/shared'
import { t, getLocale } from '@/lib/i18n'

export default function HomeScreen() {
  const [user, setUser] = useState<any>(null)
  const [loans, setLoans] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const locale = getLocale()

  useEffect(() => {
    async function load() {
      const u = await getUser()
      setUser(u)
      try {
        const res = await getLoans('status=ACTIVE&pageSize=3')
        setLoans(res.data ?? [])
      } catch {}
      setLoading(false)
    }
    load()
  }, [])

  const totalOutstanding = loans.reduce((s: number, l: any) => s + Number(l.remainingBalance), 0)

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Greeting */}
      <View style={styles.greeting}>
        <Text style={styles.greetingText}>أهلاً، {user?.name ?? ''}</Text>
      </View>

      {/* KPI cards */}
      <View style={styles.kpiRow}>
        <View style={[styles.kpiCard, { backgroundColor: '#eff6ff' }]}>
          <Text style={styles.kpiLabel}>الرصيد المستحق</Text>
          <Text style={styles.kpiValue}>{formatJOD(totalOutstanding, locale)}</Text>
        </View>
        <View style={[styles.kpiCard, { backgroundColor: '#f0fdf4' }]}>
          <Text style={styles.kpiLabel}>قروض نشطة</Text>
          <Text style={styles.kpiValue}>{loans.length}</Text>
        </View>
      </View>

      {/* Quick actions */}
      <View style={styles.section}>
        <TouchableOpacity
          style={styles.applyButton}
          onPress={() => router.push('/(borrower)/applications' as any)}
        >
          <Text style={styles.applyButtonText}>+ {t('nav.apply')}</Text>
        </TouchableOpacity>
      </View>

      {/* Active loans */}
      {loading ? (
        <ActivityIndicator color="#1d4ed8" style={{ marginTop: 32 }} />
      ) : (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('nav.loans')}</Text>
          {loans.length === 0 ? (
            <Text style={styles.empty}>{t('common.noData')}</Text>
          ) : (
            loans.map((loan: any) => (
              <TouchableOpacity
                key={loan.id}
                style={styles.loanCard}
                onPress={() => router.push(`/(borrower)/loan-detail?id=${loan.id}` as any)}
              >
                <Text style={styles.loanNo}>{loan.loanNo}</Text>
                <Text style={styles.loanAmount}>{formatJOD(Number(loan.remainingBalance), locale)}</Text>
              </TouchableOpacity>
            ))
          )}
        </View>
      )}
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f9fafb' },
  content: { padding: 20 },
  greeting: { marginBottom: 20 },
  greetingText: { fontSize: 22, fontWeight: '700', color: '#111827', textAlign: 'right' },
  kpiRow: { flexDirection: 'row', gap: 12, marginBottom: 20 },
  kpiCard: { flex: 1, borderRadius: 14, padding: 16, borderWidth: 1, borderColor: '#e5e7eb' },
  kpiLabel: { fontSize: 11, color: '#6b7280', textAlign: 'right' },
  kpiValue: { fontSize: 20, fontWeight: '700', color: '#111827', marginTop: 4, textAlign: 'right' },
  section: { marginBottom: 20 },
  sectionTitle: { fontSize: 15, fontWeight: '600', color: '#374151', marginBottom: 10, textAlign: 'right' },
  applyButton: { backgroundColor: '#1d4ed8', borderRadius: 12, padding: 16, alignItems: 'center' },
  applyButtonText: { color: '#fff', fontWeight: '600', fontSize: 15 },
  loanCard: {
    backgroundColor: '#fff', borderRadius: 12, padding: 16, marginBottom: 10,
    borderWidth: 1, borderColor: '#e5e7eb',
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
  },
  loanNo: { fontSize: 13, fontWeight: '600', color: '#1d4ed8' },
  loanAmount: { fontSize: 15, fontWeight: '700', color: '#111827' },
  empty: { textAlign: 'center', color: '#9ca3af', padding: 20 },
})
