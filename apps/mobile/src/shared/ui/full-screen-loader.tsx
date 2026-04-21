import { ActivityIndicator, View } from 'react-native';
import { COLORS } from './colors';

export function FullScreenLoader() {
  return (
    <View className="flex-1 items-center justify-center bg-page">
      <ActivityIndicator size="large" color={COLORS.accent} />
    </View>
  );
}
