import { View } from 'react-native';
import { COLORS } from './colors';

interface ProgressBarProps {
  progress: number;
}

export function ProgressBar({ progress }: ProgressBarProps) {
  const clamped = Math.min(1, Math.max(0, progress));
  const color = clamped > 0.9 ? COLORS.danger : clamped > 0.7 ? COLORS.warn : COLORS.ok;

  return (
    <View className="h-2 overflow-hidden rounded-full bg-warm" style={{ width: '100%' }}>
      <View
        className="h-full rounded-full"
        style={{ width: `${clamped * 100}%`, backgroundColor: color }}
      />
    </View>
  );
}
