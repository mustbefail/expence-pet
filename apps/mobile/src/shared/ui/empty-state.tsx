import { Text, View } from 'react-native';

interface EmptyStateProps {
  emoji: string;
  title: string;
  subtitle?: string;
  variant?: 'standalone' | 'card';
}

export function EmptyState({ emoji, title, subtitle, variant = 'standalone' }: EmptyStateProps) {
  if (variant === 'card') {
    return (
      <View className="items-center rounded-ep-lg border border-line bg-card py-12">
        <Text style={{ fontSize: 40 }}>{emoji}</Text>
        <Text className="mt-3 text-ink-2 text-sm">{title}</Text>
        {subtitle && <Text className="mt-1 text-ink-3 text-xs">{subtitle}</Text>}
      </View>
    );
  }

  return (
    <View className="flex-1 items-center justify-center py-20">
      <Text style={{ fontSize: 48 }}>{emoji}</Text>
      <Text className="mt-4 text-base text-ink-2">{title}</Text>
      {subtitle && <Text className="mt-1 text-ink-3 text-sm">{subtitle}</Text>}
    </View>
  );
}
