import { Tabs } from 'expo-router';
import { Text } from 'react-native';

const TAB_ICONS: Record<string, string> = {
  index: '🏠',
  add: '➕',
  budget: '💰',
  profile: '👤',
};

const TAB_LABELS: Record<string, string> = {
  index: 'Головна',
  add: 'Додати',
  budget: 'Бюджет',
  profile: 'Профіль',
};

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={({ route }) => ({
        tabBarIcon: () => <Text style={{ fontSize: 20 }}>{TAB_ICONS[route.name] ?? '●'}</Text>,
        tabBarLabel: TAB_LABELS[route.name] ?? route.name,
        tabBarActiveTintColor: '#2563eb',
        tabBarInactiveTintColor: '#9ca3af',
        headerShown: false,
      })}
    >
      <Tabs.Screen name="index" />
      <Tabs.Screen name="add" />
      <Tabs.Screen name="budget" />
      <Tabs.Screen name="profile" />
    </Tabs>
  );
}
