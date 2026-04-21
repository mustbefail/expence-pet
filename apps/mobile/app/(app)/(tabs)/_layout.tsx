import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import { Text, View } from 'react-native';
import { COLORS } from '@/shared/ui';

type IoniconName = React.ComponentProps<typeof Ionicons>['name'];

const TABS = {
  index: { icon: 'home-outline' as IoniconName, label: 'ГОЛОВНА' },
  budget: { icon: 'bar-chart-outline' as IoniconName, label: 'БЮДЖЕТ' },
  add: { icon: 'add' as IoniconName, label: 'ДОДАТИ', isFab: true },
  ai: { icon: 'sparkles-outline' as IoniconName, label: 'AI' },
  profile: { icon: 'person-outline' as IoniconName, label: 'ПРОФІЛЬ' },
} as const;

type TabName = keyof typeof TABS;

export default function TabsLayout() {
  const tabBarHeight = 56;

  return (
    <Tabs
      screenOptions={({ route }) => {
        const tab = TABS[route.name as TabName];
        if (!tab) return { headerShown: false };
        const isFab = 'isFab' in tab && tab.isFab;

        return {
          tabBarIcon: ({ focused, color }) => {
            if (isFab) {
              return (
                <View
                  style={{
                    width: 52,
                    height: 52,
                    borderRadius: 26,
                    backgroundColor: COLORS.accent,
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginBottom: 4,
                    shadowColor: COLORS.accent,
                    shadowOffset: { width: 0, height: 4 },
                    shadowOpacity: 0.25,
                    shadowRadius: 8,
                    elevation: 6,
                  }}
                >
                  <Ionicons name="add" size={28} color={COLORS.white} />
                </View>
              );
            }
            return <Ionicons name={tab.icon} size={20} color={color} />;
          },
          tabBarLabel: ({ focused, color }) => (
            <Text
              style={{
                fontSize: 9,
                fontWeight: focused ? '600' : '500',
                color: isFab ? COLORS.ink3 : color,
                letterSpacing: 0.5,
                marginTop: isFab ? -4 : 2,
              }}
            >
              {tab.label}
            </Text>
          ),
          tabBarActiveTintColor: COLORS.accent,
          tabBarInactiveTintColor: COLORS.ink3,
          headerShown: false,
          tabBarStyle: {
            position: 'absolute',
            bottom: 24,
            left: 24,
            right: 24,
            height: tabBarHeight,
            borderRadius: 16,
            backgroundColor: COLORS.page,
            borderTopWidth: 1,
            borderTopColor: COLORS.line,
            paddingTop: 8,
          },
          tabBarItemStyle: {
            paddingTop: 4,
          },
        };
      }}
    >
      <Tabs.Screen name="index" />
      <Tabs.Screen name="budget" />
      <Tabs.Screen name="add" />
      <Tabs.Screen name="ai" />
      <Tabs.Screen name="profile" />
    </Tabs>
  );
}
