import { Redirect, Stack } from 'expo-router';
import { useAuth } from '@/shared/auth/auth-provider';

export default function AuthLayout() {
  const { isAuthenticated, isLoading } = useAuth();

  if (!isLoading && isAuthenticated) {
    return <Redirect href="/(app)/(tabs)" />;
  }

  return (
    <Stack>
      <Stack.Screen name="login" options={{ title: 'Вхід', headerShown: false }} />
      <Stack.Screen name="register" options={{ title: 'Реєстрація', headerShown: false }} />
    </Stack>
  );
}
