import { Text, View } from 'react-native';
import { COLORS } from './colors';

interface AuthBrandingProps {
  subtitle?: string;
}

export function AuthBranding({ subtitle }: AuthBrandingProps) {
  return (
    <View style={{ alignItems: 'center', gap: 12 }}>
      <View
        style={{
          width: 72,
          height: 72,
          borderRadius: 20,
          backgroundColor: COLORS.accent,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Text style={{ fontSize: 32 }}>🐾</Text>
      </View>
      <View style={{ alignItems: 'center', gap: 4 }}>
        <Text style={{ fontSize: 36, fontWeight: '600', color: COLORS.ink, letterSpacing: -0.5 }}>
          Expense Pet
        </Text>
        {subtitle && (
          <Text style={{ fontSize: 14, color: COLORS.ink3, textAlign: 'center' }}>{subtitle}</Text>
        )}
      </View>
    </View>
  );
}
