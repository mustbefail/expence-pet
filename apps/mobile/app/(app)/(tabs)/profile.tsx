import { router } from 'expo-router';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useAuth } from '@/shared/auth/auth-provider';
import { COLORS, ScreenHeader } from '@/shared/ui';

interface SettingsRowProps {
  label: string;
  value: string;
  last?: boolean;
}

function SettingsRow({ label, value, last = false }: SettingsRowProps) {
  return (
    <>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          paddingHorizontal: 16,
          paddingVertical: 14,
        }}
      >
        <Text style={{ fontSize: 14, fontWeight: '500', color: COLORS.ink }}>{label}</Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <Text style={{ fontSize: 14, color: COLORS.ink3 }}>{value}</Text>
          <Text style={{ fontSize: 16, color: COLORS.ink3 }}>›</Text>
        </View>
      </View>
      {!last && <View style={{ height: 1, backgroundColor: COLORS.line, marginHorizontal: 16 }} />}
    </>
  );
}

export default function ProfileScreen() {
  const { logout } = useAuth();

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.page }}>
      <ScreenHeader title="Профіль" />

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingHorizontal: 24, paddingBottom: 104, gap: 24 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Profile Card */}
        <View
          style={{
            backgroundColor: COLORS.card,
            borderRadius: 16,
            padding: 20,
            flexDirection: 'row',
            alignItems: 'center',
            gap: 16,
            borderWidth: 1,
            borderColor: COLORS.line,
          }}
        >
          <View
            style={{
              width: 56,
              height: 56,
              borderRadius: 28,
              backgroundColor: COLORS.accent,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Text style={{ fontSize: 20, fontWeight: '600', color: COLORS.white }}>ОК</Text>
          </View>
          <View style={{ flex: 1, gap: 2 }}>
            <Text
              style={{ fontSize: 18, fontWeight: '600', color: COLORS.ink, letterSpacing: -0.3 }}
            >
              Expense Pet
            </Text>
            <Text style={{ fontSize: 13, color: COLORS.ink3 }}>Ваш обліковий запис</Text>
          </View>
        </View>

        {/* Settings */}
        <View style={{ gap: 8 }}>
          <Text style={{ fontSize: 14, fontWeight: '600', color: COLORS.ink }}>Налаштування</Text>
          <View
            style={{
              backgroundColor: COLORS.card,
              borderRadius: 16,
              borderWidth: 1,
              borderColor: COLORS.line,
            }}
          >
            <SettingsRow label="Ім'я" value="Expense Pet" />
            <SettingsRow label="Email" value="—" />
            <SettingsRow label="Валюта" value="₴ UAH" last />
          </View>
        </View>

        {/* AI Link */}
        <Pressable
          onPress={() => router.push('/(app)/(tabs)/ai')}
          style={({ pressed }) => ({
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            backgroundColor: COLORS.card,
            borderRadius: 16,
            padding: 16,
            opacity: pressed ? 0.8 : 1,
            borderWidth: 1,
            borderColor: COLORS.line,
          })}
        >
          <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <Text style={{ fontSize: 22 }}>🤖</Text>
            <Text style={{ fontSize: 14, fontWeight: '500', color: COLORS.ink }}>AI-Асистент</Text>
          </View>
          <Text style={{ fontSize: 18, color: COLORS.ink3 }}>›</Text>
        </Pressable>

        {/* Logout */}
        <Pressable
          onPress={logout}
          style={({ pressed }) => ({
            alignItems: 'center',
            paddingVertical: 12,
            opacity: pressed ? 0.7 : 1,
          })}
        >
          <Text style={{ fontSize: 14, color: COLORS.danger }}>Вийти з акаунту</Text>
        </Pressable>
      </ScrollView>
    </View>
  );
}
