import { useState } from 'react'
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, ScrollView, ActivityIndicator,
} from 'react-native'
import { recordPayment } from '@/lib/api'
import { t } from '@/lib/i18n'

export default function AdminPaymentsScreen() {
  const [loanId, setLoanId] = useState('')
  const [amount, setAmount] = useState('')
  const [method, setMethod] = useState('CASH')
  const [transactionRef, setTransactionRef] = useState('')
  const [loading, setLoading] = useState(false)

  const methods = [
    { key: 'CASH', label: t('payment.CASH') },
    { key: 'CLIQ', label: t('payment.CLIQ') },
    { key: 'BANK_TRANSFER', label: t('payment.BANK_TRANSFER') },
  ]

  async function handleRecord() {
    if (!loanId || !amount || !method) {
      Alert.alert('يرجى ملء جميع الحقول المطلوبة')
      return
    }

    setLoading(true)
    try {
      await recordPayment({
        loanId,
        amount: parseFloat(amount),
        method,
        transactionRef: transactionRef || undefined,
      })
      Alert.alert('✓', 'تم تسجيل الدفعة بنجاح')
      setLoanId('')
      setAmount('')
      setTransactionRef('')
    } catch (e: any) {
      Alert.alert('خطأ', e.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>تسجيل دفعة</Text>

      <View style={styles.card}>
        <Text style={styles.label}>رقم القرض (Loan ID)</Text>
        <TextInput
          style={styles.input}
          value={loanId}
          onChangeText={setLoanId}
          placeholder="loan ID..."
          placeholderTextColor="#9ca3af"
          textAlign="left"
          autoCapitalize="none"
        />

        <Text style={[styles.label, { marginTop: 16 }]}>المبلغ (د.أ)</Text>
        <TextInput
          style={styles.input}
          value={amount}
          onChangeText={setAmount}
          keyboardType="decimal-pad"
          placeholder="0.000"
          placeholderTextColor="#9ca3af"
          textAlign="left"
        />

        <Text style={[styles.label, { marginTop: 16 }]}>طريقة الدفع</Text>
        <View style={styles.methodRow}>
          {methods.map((m) => (
            <TouchableOpacity
              key={m.key}
              onPress={() => setMethod(m.key)}
              style={[styles.methodBtn, method === m.key && styles.methodBtnActive]}
            >
              <Text style={[styles.methodText, method === m.key && { color: '#fff' }]}>
                {m.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {method !== 'CASH' && (
          <>
            <Text style={[styles.label, { marginTop: 16 }]}>رقم المرجع (اختياري)</Text>
            <TextInput
              style={styles.input}
              value={transactionRef}
              onChangeText={setTransactionRef}
              placeholder="REF..."
              placeholderTextColor="#9ca3af"
              textAlign="left"
            />
          </>
        )}

        <TouchableOpacity style={styles.submitBtn} onPress={handleRecord} disabled={loading}>
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.submitText}>تسجيل الدفعة</Text>
          )}
        </TouchableOpacity>
      </View>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f9fafb' },
  content: { padding: 20 },
  title: { fontSize: 22, fontWeight: '700', color: '#111827', textAlign: 'right', marginBottom: 16 },
  card: {
    backgroundColor: '#fff', borderRadius: 16, padding: 20,
    borderWidth: 1, borderColor: '#e5e7eb',
  },
  label: { fontSize: 13, fontWeight: '500', color: '#374151', textAlign: 'right', marginBottom: 6 },
  input: {
    borderWidth: 1, borderColor: '#d1d5db', borderRadius: 10,
    paddingHorizontal: 14, paddingVertical: 11, fontSize: 14,
    color: '#111827', backgroundColor: '#f9fafb',
  },
  methodRow: { flexDirection: 'row', gap: 8 },
  methodBtn: {
    flex: 1, borderRadius: 8, padding: 10, alignItems: 'center',
    borderWidth: 1, borderColor: '#d1d5db', backgroundColor: '#f9fafb',
  },
  methodBtnActive: { backgroundColor: '#1d4ed8', borderColor: '#1d4ed8' },
  methodText: { fontSize: 12, fontWeight: '600', color: '#374151' },
  submitBtn: {
    backgroundColor: '#16a34a', borderRadius: 12, padding: 16,
    alignItems: 'center', marginTop: 24,
  },
  submitText: { color: '#fff', fontSize: 15, fontWeight: '700' },
})
