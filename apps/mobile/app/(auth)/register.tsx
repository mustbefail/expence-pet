import { type RegisterInput, registerSchema } from '@expense-pet/shared';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link } from 'expo-router';
import { Controller, useForm } from 'react-hook-form';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  Text,
  TextInput,
  View,
} from 'react-native';
import { ApiError } from '@/shared/api/api-error';
import { useAuth } from '@/shared/auth/auth-provider';

export default function RegisterScreen() {
  const { register } = useAuth();
  const {
    control,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (data: RegisterInput) => {
    try {
      await register(data.email, data.password);
    } catch (err) {
      const message = err instanceof ApiError ? err.message : 'Помилка реєстрації';
      setError('root', { message });
    }
  };

  return (
    <KeyboardAvoidingView
      className="flex-1 bg-white"
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <View className="flex-1 justify-center px-6">
        <Text className="mb-2 font-bold text-3xl text-gray-900">Реєстрація</Text>
        <Text className="mb-8 text-gray-500">Expense Pet</Text>

        <Controller
          control={control}
          name="email"
          render={({ field: { onChange, value, onBlur } }) => (
            <View className="mb-4">
              <Text className="mb-1 font-medium text-gray-700 text-sm">Email</Text>
              <TextInput
                className="rounded-lg border border-gray-300 px-4 py-3 text-base"
                placeholder="you@example.com"
                autoCapitalize="none"
                keyboardType="email-address"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
              />
              {errors.email && (
                <Text className="mt-1 text-danger text-sm">{errors.email.message}</Text>
              )}
            </View>
          )}
        />

        <Controller
          control={control}
          name="password"
          render={({ field: { onChange, value, onBlur } }) => (
            <View className="mb-6">
              <Text className="mb-1 font-medium text-gray-700 text-sm">Пароль</Text>
              <TextInput
                className="rounded-lg border border-gray-300 px-4 py-3 text-base"
                placeholder="Мінімум 8 символів"
                secureTextEntry
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
              />
              {errors.password && (
                <Text className="mt-1 text-danger text-sm">{errors.password.message}</Text>
              )}
            </View>
          )}
        />

        {errors.root && (
          <Text className="mb-4 text-center text-danger text-sm">{errors.root.message}</Text>
        )}

        <Pressable
          className="items-center rounded-lg bg-primary-600 py-4"
          onPress={handleSubmit(onSubmit)}
          disabled={isSubmitting}
        >
          {isSubmitting ? (
            <ActivityIndicator color="white" />
          ) : (
            <Text className="font-semibold text-base text-white">Зареєструватися</Text>
          )}
        </Pressable>

        <View className="mt-6 flex-row justify-center">
          <Text className="text-gray-500">Вже є акаунт? </Text>
          <Link href="/(auth)/login">
            <Text className="font-medium text-primary-600">Увійти</Text>
          </Link>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}
