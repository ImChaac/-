import { useEffect, useState } from 'react'
import { View, Text, FlatList, StyleSheet, ActivityIndicator } from 'react-native'
import { getApplications } from '@/lib/api'
import { formatJOD } from '@hawsh/shared'
import { t, getLocale } from '@/lib/i18n'

const statusColor: Record<string, { bg: string; text: string }> = {
  DRAFT: { bg: '#f3f4f6', text: '#374151' },
  SUBMITTED: { bg: '#dbeafe', text: '#1d4ed8' },
  UNDER_REVIEW: { bg: '#fef3c7', text: '#b45309' },
  APPROVED: { bg: '#dcfce7', text: '#16a34a' },
  REJECTED: { bg: '#fee2e2', text: '#dc2626' },
  CANCELLED: { bg: '#f3f4f6', text: '#9ca3af' },
}

export default function ApplicationsScreen() {
  const [apps, setApps] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const locale = getLocale()

  useEffect(() => {
    getApplications()
      .then((res) => { setApps(res.data ?? []); setLoading(false) })
      .catch(() => setLoading(false))
  }, [])

  return (
    <View style={styles.container}>
      {loading ? (
        <ActivityIndicator color="#1d4ed8" style={{ marginTop: 60 }} />
      ) : (
        <FlatList
          data={apps}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ padding: 16 }}
          ListEmptyComponent={<Text style={styles.empty}>{t('common.noData')}</Text>}
          renderItem={({ item }) => {
            const colors = statusColor[item.status] ?? { bg: '#f3f4f6', text: '#374151' }
            return (
              <View style={styles.card}>
                <View style={styles.row}>
                  <Text style={styles.appNo}>{item.applicationNo}</Text>
                  <View style={[styles.badge, { backgroundColor: colors.bg }]}>
                    <Text style={[styles.badgeText, { color: colors.text }]}>
                      {t(`appStatus.${item.status}`)}
                    </Text>
                  </View>
                </View>
                <Text style={styles.productName}>
                  {locale === 'ar' ? item.product?.nameAr : (item.product?.nameEn ?? item.product?.nameAr)}
                </Text>
                <Text style={styles.amount}>{formatJOD(Number(item.requestedAmount), locale)}</Text>
              </View>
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
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },
  appNo: { fontSize: 13, fontWeight: '700', color: '#111827' },
  badge: { paddingHorizontal: 10, paddingVertical: 3, borderRadius: 20 },
  badgeText: { fontSize: 11, fontWeight: '600' },
  productName: { fontSize: 12, color: '#6b7280', marginBottom: 4, textAlign: 'right' },
  amount: { fontSize: 16, fontWeight: '700', color: '#1d4ed8', textAlign: 'right' },
})
