import { Tabs } from 'expo-router'
import { t } from '@/lib/i18n'

export default function AdminTabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerStyle: { backgroundColor: '#111827' },
        headerTintColor: '#fff',
        tabBarActiveTintColor: '#1d4ed8',
      }}
    >
      <Tabs.Screen name="dashboard" options={{ title: 'الإدارة', tabBarLabel: 'الرئيسية' }} />
      <Tabs.Screen name="applications" options={{ title: 'الطلبات', tabBarLabel: 'الطلبات' }} />
      <Tabs.Screen name="payments" options={{ title: 'المدفوعات', tabBarLabel: 'المدفوعات' }} />
    </Tabs>
  )
}
