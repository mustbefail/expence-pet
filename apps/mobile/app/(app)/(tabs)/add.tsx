import type { CreateExpenseInput } from '@expense-pet/shared';
import { createExpenseSchema } from '@expense-pet/shared';
import { zodResolver } from '@hookform/resolvers/zod';
import { useQueryClient } from '@tanstack/react-query';
import { router } from 'expo-router';
import { Controller, useForm } from 'react-hook-form';
import { ActivityIndicator, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { ApiError } from '@/shared/api/api-error';
import { http } from '@/shared/api/http-client';

export default function AddExpenseScreen() {
  const qc = useQueryClient();
  const {
    control,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<CreateExpenseInput>({
    resolver: zodResolver(createExpenseSchema),
    defaultValues: { date: new Date().toISOString().slice(0, 10) },
  });

  const onSubmit = async (data: CreateExpenseInput) => {
    try {
      await http.post('/expenses', data);
      await qc.invalidateQueries({ queryKey: ['expenses'] });
      router.back();
    } catch (err) {
      const message = err instanceof ApiError ? err.message : 'Помилка збереження';
      setError('root', { message });
    }
  };

  return (
    <ScrollView className="flex-1 bg-white">
      <View className="px-6 pt-14 pb-4">
        <Text className="mb-6 font-bold text-2xl text-gray-900">Нова витрата</Text>

        <Controller
          control={control}
          name="amount"
          render={({ field: { onChange, value, onBlur } }) => (
            <View className="mb-4">
              <Text className="mb-1 font-medium text-gray-700 text-sm">Сума (₴)</Text>
              <TextInput
                className="rounded-lg border border-gray-300 px-4 py-3 text-base"
                placeholder="0.00"
                keyboardType="decimal-pad"
                value={String(value ?? '')}
                onChangeText={(v) => onChange(Number(v))}
                onBlur={onBlur}
              />
              {errors.amount && (
                <Text className="mt-1 text-danger text-sm">{errors.amount.message}</Text>
              )}
            </View>
          )}
        />

        <Controller
          control={control}
          name="description"
          render={({ field: { onChange, value, onBlur } }) => (
            <View className="mb-4">
              <Text className="mb-1 font-medium text-gray-700 text-sm">Опис</Text>
              <TextInput
                className="rounded-lg border border-gray-300 px-4 py-3 text-base"
                placeholder="Кава, продукти..."
                value={value ?? ''}
                onChangeText={onChange}
                onBlur={onBlur}
              />
              {errors.description && (
                <Text className="mt-1 text-danger text-sm">{errors.description.message}</Text>
              )}
            </View>
          )}
        />

        <Controller
          control={control}
          name="date"
          render={({ field: { onChange, value, onBlur } }) => (
            <View className="mb-6">
              <Text className="mb-1 font-medium text-gray-700 text-sm">Дата</Text>
              <TextInput
                className="rounded-lg border border-gray-300 px-4 py-3 text-base"
                placeholder="РРРР-ММ-ДД"
                value={value ?? ''}
                onChangeText={onChange}
                onBlur={onBlur}
              />
              {errors.date && (
                <Text className="mt-1 text-danger text-sm">{errors.date.message}</Text>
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
            <Text className="font-semibold text-base text-white">Зберегти</Text>
          )}
        </Pressable>
      </View>
    </ScrollView>
  );
}
