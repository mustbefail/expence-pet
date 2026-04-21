import type { ReactNode } from 'react';
import { Text, View } from 'react-native';

interface FormFieldProps {
  label: string;
  error?: string;
  children: ReactNode;
}

export function FormField({ label, error, children }: FormFieldProps) {
  return (
    <View className="gap-1.5">
      <Text className="font-medium text-ink-2 text-sm">{label}</Text>
      {children}
      {error && <Text className="text-danger text-xs">{error}</Text>}
    </View>
  );
}
