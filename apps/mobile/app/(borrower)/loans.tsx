import { useEffect, useState } from 'react'
import { View, Text, FlatList, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native'
import { router } from 'expo-router'
import { getLoans } from '@/lib/api'
import { formatJOD } from '@hawsh/shared'
import { t, getLocale } from '@/lib/i18n'

export default function LoansScreen() {
  const [loans, setLoans] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const locale = getLocale()

  useEffect(() => {
    getLoans().then((res) => {
      setLoans(res.data ?? [])
      setLoading(false)
    }).catch(() => setLoading(false))
  }, [])

  const statusColor: Record<string, string> = {
    ACTIVE: '#16a34a',
    PARTIALLY_PAID: '#2563eb',
    FULLY_PAID: '#059669',
    DEFAULTED: '#dc2626',
    PENDING_DISBURSEMENT: '#d97706',
  }

  return (
    <View style={styles.container}>
      {loading ? (
        <ActivityIndicator color="#1d4ed8" style={{ marginTop: 60 }} />
      ) : (
        <FlatList
          data={loans}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ padding: 16 }}
          ListEmptyComponent={<Text style={styles.empty}>{t('common.noData')}</Text>}
          renderItem={({ item }) => {
            const progress = Number(item.totalPaid) / Number(item.totalRepayable)
            return (
              <TouchableOpacity
                style={styles.card}
                onPress={() => router.push(`/(borrower)/loan-detail?id=${item.id}` as any)}
              >
                <View style={styles.cardHeader}>
                  <Text style={styles.loanNo}>{item.loanNo}</Text>
                  <Text style={[styles.status, { color: statusColor[item.status] ?? '#374151' }]}>
                    {t(`loanStatus.${item.status}`)}
                  </Text>
                </View>
                <View style={styles.progressBar}>
                  <View style={[styles.progressFill, { width: `${Math.min(100, progress * 100)}%` }]} />
                </View>
                <View style={styles.cardFooter}>
                  <Text style={styles.paid}>{formatJOD(Number(item.totalPaid), locale)}</Text>
                  <Text style={styles.remaining}>{formatJOD(Number(item.remainingBalance), locale)}</Text>
                </View>
              </TouchableOpacity>
            )
          }}
        />
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f9fafb' },
  empty: { textAlign: 'center', color: '#9ca3af', marginTop: 60 },
  card: {
    backgroundColor: '#fff', borderRadius: 14, padding: 16, marginBottom: 12,
    borderWidth: 1, borderColor: '#e5e7eb',
  },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 },
  loanNo: { fontSize: 14, fontWeight: '700', color: '#1d4ed8' },
  status: { fontSize: 12, fontWeight: '600' },
  progressBar: { height: 6, backgroundColor: '#e5e7eb', borderRadius: 3, marginBottom: 8, overflow: 'hidden' },
  progressFill: { height: '100%', backgroundColor: '#1d4ed8', borderRadius: 3 },
  cardFooter: { flexDirection: 'row', justifyContent: 'space-between' },
  paid: { fontSize: 12, color: '#16a34a' },
  remaining: { fontSize: 12, color: '#6b7280' },
})
