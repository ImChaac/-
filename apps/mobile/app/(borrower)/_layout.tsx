import { Tabs } from 'expo-router'
import { t } from '@/lib/i18n'

export default function BorrowerTabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerStyle: { backgroundColor: '#1d4ed8' },
        headerTintColor: '#fff',
        headerTitleStyle: { fontWeight: '600' },
        tabBarActiveTintColor: '#1d4ed8',
        tabBarStyle: { borderTopColor: '#e5e7eb' },
      }}
    >
      <Tabs.Screen
        name="home"
        options={{ title: t('nav.dashboard'), tabBarLabel: t('nav.dashboard') }}
      />
      <Tabs.Screen
        name="applications"
        options={{ title: t('nav.applications'), tabBarLabel: t('nav.applications') }}
      />
      <Tabs.Screen
        name="loans"
        options={{ title: t('nav.loans'), tabBarLabel: t('nav.loans') }}
      />
      <Tabs.Screen
        name="profile"
        options={{ title: t('nav.profile'), tabBarLabel: t('nav.profile') }}
      />
    </Tabs>
  )
}
