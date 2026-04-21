import { type LoginInput, loginSchema } from '@expense-pet/shared';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link } from 'expo-router';
import { Controller, useForm } from 'react-hook-form';
import { Pressable, Text, View } from 'react-native';
import { ApiError } from '@/shared/api/api-error';
import { useAuth } from '@/shared/auth/auth-provider';
import { AuthBranding, Button, COLORS, KeyboardScrollView, StyledTextInput } from '@/shared/ui';

export default function LoginScreen() {
  const { login } = useAuth();
  const {
    control,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginInput) => {
    try {
      await login(data.email, data.password);
    } catch (err) {
      console.error('Login error:', err);
      const message = err instanceof ApiError ? err.message : 'Помилка входу';
      setError('root', { message });
    }
  };

  return (
    <KeyboardScrollView contentContainerStyle={{ flexGrow: 1, padding: 24 }}>
      <View style={{ flex: 1, justifyContent: 'center', gap: 32 }}>
        <AuthBranding subtitle="Трекер витрат з AI-асистентом" />

        {/* Toggle */}
        <View
          style={{
            flexDirection: 'row',
            backgroundColor: COLORS.warm,
            borderRadius: 10,
            padding: 4,
          }}
        >
          <View
            style={{
              flex: 1,
              backgroundColor: COLORS.card,
              borderRadius: 8,
              paddingVertical: 10,
              alignItems: 'center',
            }}
          >
            <Text style={{ fontSize: 14, fontWeight: '600', color: COLORS.ink }}>Увійти</Text>
          </View>
          <Link href="/(auth)/register" asChild>
            <Pressable style={{ flex: 1, paddingVertical: 10, alignItems: 'center' }}>
              <Text style={{ fontSize: 14, fontWeight: '500', color: COLORS.ink3 }}>
                Зареєструватися
              </Text>
            </Pressable>
          </Link>
        </View>

        {/* Form */}
        <View style={{ gap: 16 }}>
          <Controller
            control={control}
            name="email"
            render={({ field: { onChange, value, onBlur } }) => (
              <StyledTextInput
                placeholder="Email"
                autoCapitalize="none"
                keyboardType="email-address"
                autoComplete="email"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
              />
            )}
          />
          <Controller
            control={control}
            name="password"
            render={({ field: { onChange, value, onBlur } }) => (
              <StyledTextInput
                placeholder="Пароль"
                secureTextEntry
                autoComplete="password"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
              />
            )}
          />
          {errors.root && (
            <Text style={{ color: COLORS.danger, fontSize: 13, textAlign: 'center' }}>
              {errors.root.message}
            </Text>
          )}
        </View>

        {/* Actions */}
        <View style={{ gap: 12 }}>
          <Button label="Увійти" onPress={handleSubmit(onSubmit)} loading={isSubmitting} />
          <Pressable style={{ alignItems: 'center', paddingVertical: 12 }}>
            <Text style={{ fontSize: 14, color: COLORS.ink3 }}>Забули пароль?</Text>
          </Pressable>
        </View>
      </View>
    </KeyboardScrollView>
  );
}
