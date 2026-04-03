import { useEffect, useState } from 'react'
import {
  View, Text, FlatList, TouchableOpacity, StyleSheet, ActivityIndicator, Alert,
} from 'react-native'
import { getApplications, submitDecision } from '@/lib/api'
import { formatJOD } from '@hawsh/shared'
import { t, getLocale } from '@/lib/i18n'

export default function AdminApplicationsScreen() {
  const [apps, setApps] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const locale = getLocale()

  async function load() {
    setLoading(true)
    try {
      const res = await getApplications('status=SUBMITTED&pageSize=30')
      setApps(res.data ?? [])
    } catch {}
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  async function handleDecision(appId: string, appNo: string, decision: 'APPROVED' | 'REJECTED', requestedAmount: number, requestedTermMonths: number) {
    if (decision === 'APPROVED') {
      try {
        await submitDecision(appId, {
          decision: 'APPROVED',
          approvedAmount: requestedAmount,
          approvedTermMonths: requestedTermMonths,
          reviewerNotes: 'Approved via mobile',
        })
        Alert.alert('✓', `تم قبول الطلب ${appNo}`)
        load()
      } catch (e: any) {
        Alert.alert('خطأ', e.message)
      }
    } else {
      Alert.prompt(
        'رفض الطلب',
        'سبب الرفض:',
        async (reason) => {
          if (!reason) return
          try {
            await submitDecision(appId, { decision: 'REJECTED', rejectionReason: reason })
            Alert.alert('✓', `تم رفض الطلب ${appNo}`)
            load()
          } catch (e: any) {
            Alert.alert('خطأ', e.message)
          }
        }
      )
    }
  }

  return (
    <View style={styles.container}>
      {loading ? (
        <ActivityIndicator color="#1d4ed8" style={{ marginTop: 60 }} />
      ) : (
        <FlatList
          data={apps}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ padding: 16 }}
          ListEmptyComponent={<Text style={styles.empty}>لا توجد طلبات معلقة</Text>}
          renderItem={({ item }) => (
            <View style={styles.card}>
              <View style={styles.header}>
                <Text style={styles.appNo}>{item.applicationNo}</Text>
                <Text style={styles.amount}>{formatJOD(Number(item.requestedAmount), locale)}</Text>
              </View>
              <Text style={styles.borrower}>
                {locale === 'ar' ? item.borrower?.nameAr : (item.borrower?.nameEn ?? item.borrower?.nameAr)}
              </Text>
              <Text style={styles.product}>
                {locale === 'ar' ? item.product?.nameAr : (item.product?.nameEn ?? item.product?.nameAr)}
                {' · '}{item.requestedTermMonths} {t('common.months')}
              </Text>
              <View style={styles.actions}>
                <TouchableOpacity
                  style={[styles.actionBtn, { backgroundColor: '#dcfce7' }]}
                  onPress={() => handleDecision(item.id, item.applicationNo, 'APPROVED', Number(item.requestedAmount), item.requestedTermMonths)}
                >
                  <Text style={{ color: '#16a34a', fontWeight: '600' }}>{t('common.approve')}</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.actionBtn, { backgroundColor: '#fee2e2' }]}
                  onPress={() => handleDecision(item.id, item.applicationNo, 'REJECTED', Number(item.requestedAmount), item.requestedTermMonths)}
                >
                  <Text style={{ color: '#dc2626', fontWeight: '600' }}>{t('common.reject')}</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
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
  header: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  appNo: { fontSize: 13, fontWeight: '700', color: '#111827' },
  amount: { fontSize: 15, fontWeight: '700', color: '#1d4ed8' },
  borrower: { fontSize: 13, color: '#374151', textAlign: 'right', marginBottom: 2 },
  product: { fontSize: 11, color: '#6b7280', textAlign: 'right', marginBottom: 12 },
  actions: { flexDirection: 'row', gap: 10 },
  actionBtn: { flex: 1, borderRadius: 8, padding: 10, alignItems: 'center' },
})
