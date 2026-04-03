import { useEffect, useState } from 'react'
import { View, Text, ScrollView, StyleSheet, ActivityIndicator } from 'react-native'
import { getAdminDashboard } from '@/lib/api'
import { formatJOD } from '@hawsh/shared'
import { getLocale } from '@/lib/i18n'

export default function AdminDashboardScreen() {
  const [data, setData] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const locale = getLocale()

  useEffect(() => {
    getAdminDashboard()
      .then((res) => { setData(res.data); setLoading(false) })
      .catch(() => setLoading(false))
  }, [])

  if (loading) return <ActivityIndicator style={{ marginTop: 80 }} color="#1d4ed8" />

  const kpis = data
    ? [
        { label: 'محفظة التمويل', value: formatJOD(data.totalPortfolio, locale), color: '#eff6ff' },
        { label: 'طلبات معلقة', value: String(data.pendingApplications), color: '#fefce8' },
        { label: 'صرف هذا الشهر', value: formatJOD(data.disbursedThisMonth, locale), color: '#f0fdf4' },
        { label: 'تحصيل هذا الشهر', value: formatJOD(data.collectedThisMonth, locale), color: '#ecfdf5' },
        { label: 'أقساط متأخرة', value: String(data.overdueInstallments), color: data.overdueInstallments > 0 ? '#fef2f2' : '#f9fafb' },
      ]
    : []

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>لوحة الإدارة</Text>
      <View style={styles.grid}>
        {kpis.map((kpi) => (
          <View key={kpi.label} style={[styles.kpiCard, { backgroundColor: kpi.color }]}>
            <Text style={styles.kpiLabel}>{kpi.label}</Text>
            <Text style={styles.kpiValue}>{kpi.value}</Text>
          </View>
        ))}
      </View>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f9fafb' },
  content: { padding: 20 },
  title: { fontSize: 22, fontWeight: '700', color: '#111827', textAlign: 'right', marginBottom: 16 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  kpiCard: {
    width: '47%', borderRadius: 14, padding: 16,
    borderWidth: 1, borderColor: '#e5e7eb',
  },
  kpiLabel: { fontSize: 11, color: '#6b7280', textAlign: 'right' },
  kpiValue: { fontSize: 18, fontWeight: '700', color: '#111827', marginTop: 6, textAlign: 'right' },
})
