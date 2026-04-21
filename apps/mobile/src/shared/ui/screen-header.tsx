import type { ReactNode } from 'react';
import { Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS } from './colors';

interface ScreenHeaderProps {
  title: string;
  subtitle?: string;
  right?: ReactNode;
  small?: boolean;
}

export function ScreenHeader({ title, subtitle, right, small = false }: ScreenHeaderProps) {
  const insets = useSafeAreaInsets();

  return (
    <View
      style={{
        backgroundColor: COLORS.page,
        paddingHorizontal: 24,
        paddingBottom: 12,
        paddingTop: insets.top + 4,
      }}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <View style={{ flex: 1 }}>
          <Text
            style={{
              fontSize: small ? 18 : 34,
              fontWeight: '600',
              color: COLORS.ink,
              letterSpacing: small ? -0.3 : -0.5,
            }}
          >
            {title}
          </Text>
          {subtitle && (
            <Text style={{ marginTop: 2, fontSize: 13, color: COLORS.ink3 }}>{subtitle}</Text>
          )}
        </View>
        {right}
      </View>
    </View>
  );
}
