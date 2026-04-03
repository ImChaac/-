import { useState } from 'react'
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  KeyboardAvoidingView, Platform, ActivityIndicator, Alert,
} from 'react-native'
import { router } from 'expo-router'
import { saveSession, isAdmin } from '@/lib/auth'
import { t } from '@/lib/i18n'

export default function LoginScreen() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleLogin() {
    if (!email || !password) return
    setLoading(true)

    try {
      const baseUrl = process.env.EXPO_PUBLIC_APP_URL ?? 'http://localhost:3000'

      // Get CSRF token
      const csrfRes = await fetch(`${baseUrl}/api/auth/csrf`)
      const { csrfToken } = await csrfRes.json()

      // Sign in via NextAuth credentials
      const res = await fetch(`${baseUrl}/api/auth/callback/credentials`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({ email, password, csrfToken, redirect: 'false' }).toString(),
        redirect: 'manual',
      })

      if (res.status >= 400) {
        Alert.alert(t('errors.invalidCredentials'))
        return
      }

      // Get session
      const sessionRes = await fetch(`${baseUrl}/api/auth/session`, {
        headers: { Cookie: res.headers.get('set-cookie') ?? '' },
      })
      const session = await sessionRes.json()

      if (!session?.user) {
        Alert.alert(t('errors.invalidCredentials'))
        return
      }

      const token = res.headers.get('set-cookie')?.match(/next-auth\.session-token=([^;]+)/)?.[1] ?? ''

      await saveSession(token, {
        id: session.user.id ?? '',
        email: session.user.email ?? '',
        name: session.user.name ?? '',
        nameEn: session.user.nameEn,
        role: session.user.role ?? 'BORROWER',
        preferredLanguage: session.user.preferredLanguage ?? 'ar',
      })

      if (isAdmin(session.user.role)) {
        router.replace('/(admin)/dashboard')
      } else {
        router.replace('/(borrower)/home')
      }
    } catch {
      Alert.alert(t('errors.serverError'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={styles.card}>
        {/* Logo */}
        <Text style={styles.logo}>حوش</Text>
        <Text style={styles.subtitle}>تمويل ميسّر للجميع</Text>

        <View style={styles.form}>
          <Text style={styles.label}>{t('auth.email')}</Text>
          <TextInput
            style={styles.input}
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            textAlign="left"
            placeholderTextColor="#9ca3af"
          />

          <Text style={[styles.label, { marginTop: 16 }]}>{t('auth.password')}</Text>
          <TextInput
            style={styles.input}
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            textAlign="left"
            placeholderTextColor="#9ca3af"
          />

          <TouchableOpacity style={styles.button} onPress={handleLogin} disabled={loading}>
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.buttonText}>{t('auth.signIn')}</Text>
            )}
          </TouchableOpacity>
        </View>
      </View>
    </KeyboardAvoidingView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#eff6ff',
    justifyContent: 'center',
    padding: 24,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 32,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  logo: {
    fontSize: 40,
    fontWeight: '700',
    color: '#1d4ed8',
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 13,
    color: '#6b7280',
    textAlign: 'center',
    marginTop: 4,
    marginBottom: 28,
  },
  form: {},
  label: {
    fontSize: 13,
    fontWeight: '500',
    color: '#374151',
    marginBottom: 6,
    textAlign: 'right',
  },
  input: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 14,
    color: '#111827',
    backgroundColor: '#f9fafb',
  },
  button: {
    backgroundColor: '#1d4ed8',
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 24,
  },
  buttonText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '600',
  },
})
