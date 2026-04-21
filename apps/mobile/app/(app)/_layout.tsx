import { Redirect, Stack } from 'expo-router';
import { useAuth } from '@/shared/auth/auth-provider';
import { FullScreenLoader } from '@/shared/ui';

export default function AppLayout() {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) return <FullScreenLoader />;
  if (!isAuthenticated) return <Redirect href="/(auth)/login" />;

  return <Stack screenOptions={{ headerShown: false }} />;
}
