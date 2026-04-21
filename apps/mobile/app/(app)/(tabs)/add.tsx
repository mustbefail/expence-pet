import type { CreateExpenseInput } from '@expense-pet/shared';
import { createExpenseSchema } from '@expense-pet/shared';
import { zodResolver } from '@hookform/resolvers/zod';
import { router } from 'expo-router';
import { useRef } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { ActivityIndicator, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useCategories } from '@/features/categories';
import { useCreateExpense } from '@/features/expenses';
import { ApiError } from '@/shared/api/api-error';
import { Button, CategoryIcon, COLORS, StyledTextInput } from '@/shared/ui';

function CategoryChip({
  title,
  selected,
  onPress,
}: {
  title: string;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => ({
        opacity: pressed ? 0.8 : 1,
        alignItems: 'center',
        justifyContent: 'center',
        gap: 6,
        paddingVertical: 12,
        paddingHorizontal: 16,
        borderRadius: 12,
        borderWidth: selected ? 2 : 1,
        backgroundColor: selected ? COLORS.accentSoft : COLORS.card,
        borderColor: selected ? COLORS.accent : COLORS.line,
        minWidth: 72,
      })}
    >
      <CategoryIcon title={title} size={22} color={selected ? COLORS.accent : COLORS.ink3} />
      <Text
        style={{
          fontSize: 11,
          fontWeight: '500',
          color: selected ? COLORS.accent : COLORS.ink3,
          textAlign: 'center',
        }}
        numberOfLines={1}
      >
        {title.length > 9 ? `${title.slice(0, 8)}…` : title}
      </Text>
    </Pressable>
  );
}

export default function AddExpenseScreen() {
  const insets = useSafeAreaInsets();
  const { data: categories = [] } = useCategories();
  const createExpense = useCreateExpense();

  const {
    control,
    handleSubmit,
    setError,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<CreateExpenseInput>({
    resolver: zodResolver(createExpenseSchema),
    defaultValues: { date: new Date().toISOString().slice(0, 10) },
  });

  const amountInputRef = useRef<TextInput>(null);
  const selectedCategoryId = watch('categoryId');

  const onSubmit = async (data: CreateExpenseInput) => {
    try {
      await createExpense.mutateAsync(data);
      router.back();
    } catch (err) {
      const message = err instanceof ApiError ? err.message : 'Помилка збереження';
      setError('root', { message });
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.page }}>
      {/* Header */}
      <View
        style={{
          paddingTop: insets.top + 4,
          paddingBottom: 12,
          paddingHorizontal: 24,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          backgroundColor: COLORS.page,
        }}
      >
        <View style={{ width: 40 }} />
        <Text style={{ fontSize: 18, fontWeight: '600', color: COLORS.ink, letterSpacing: -0.3 }}>
          Нова витрата
        </Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingHorizontal: 24, paddingBottom: 104, gap: 24 }}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Amount Display */}
        <Controller
          control={control}
          name="amount"
          render={({ field: { onChange, value, onBlur } }) => (
            <View style={{ alignItems: 'center', paddingVertical: 24, gap: 8 }}>
              <Text style={{ fontSize: 13, fontWeight: '500', color: COLORS.ink3 }}>Сума</Text>
              <Pressable onPress={() => amountInputRef.current?.focus()}>
                <Text
                  style={{
                    fontSize: 48,
                    fontWeight: '600',
                    color: COLORS.ink,
                    letterSpacing: -0.5,
                  }}
                >
                  {value ? `${Number(value).toFixed(0)} ₴` : '0 ₴'}
                </Text>
              </Pressable>
              <TextInput
                ref={amountInputRef}
                keyboardType="decimal-pad"
                value={String(value ?? '')}
                onChangeText={(v) => {
                  const trimmed = v.trim().replace(',', '.');
                  if (trimmed === '') {
                    onChange(undefined);
                    return;
                  }
                  const n = Number(trimmed);
                  onChange(Number.isFinite(n) ? n : undefined);
                }}
                onBlur={onBlur}
                style={{ position: 'absolute', opacity: 0, height: 0, width: 0 }}
              />
            </View>
          )}
        />
        {errors.amount && (
          <Text style={{ fontSize: 12, color: COLORS.danger, marginTop: -16 }}>
            {errors.amount.message}
          </Text>
        )}

        {/* Category Section */}
        <View style={{ gap: 10 }}>
          <Text style={{ fontSize: 14, fontWeight: '600', color: COLORS.ink }}>Категорія</Text>
          {categories.length === 0 ? (
            <View
              style={{ flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 8 }}
            >
              <ActivityIndicator size="small" color={COLORS.accent} />
              <Text style={{ fontSize: 14, color: COLORS.ink3 }}>Завантаження...</Text>
            </View>
          ) : (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ gap: 8 }}
            >
              {categories.map((cat) => (
                <CategoryChip
                  key={cat.id}
                  title={cat.title}
                  selected={selectedCategoryId === cat.id}
                  onPress={() => setValue('categoryId', cat.id, { shouldValidate: true })}
                />
              ))}
            </ScrollView>
          )}
          {errors.categoryId && (
            <Text style={{ fontSize: 12, color: COLORS.danger }}>{errors.categoryId.message}</Text>
          )}
        </View>

        {/* Description */}
        <Controller
          control={control}
          name="description"
          render={({ field: { onChange, value, onBlur } }) => (
            <StyledTextInput
              placeholder="Опис (опціонально)"
              value={value ?? ''}
              onChangeText={onChange}
              onBlur={onBlur}
            />
          )}
        />

        {/* Date Row */}
        <Controller
          control={control}
          name="date"
          render={({ field: { value } }) => (
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
                backgroundColor: COLORS.card,
                borderRadius: 8,
                borderWidth: 1,
                borderColor: COLORS.line,
                paddingHorizontal: 16,
                paddingVertical: 14,
              }}
            >
              <Text style={{ fontSize: 14, color: COLORS.ink }}>
                {value
                  ? new Date(value + 'T00:00:00').toLocaleDateString('uk-UA', {
                      day: 'numeric',
                      month: 'long',
                      year: 'numeric',
                    })
                  : 'Сьогодні'}
              </Text>
              <Text style={{ fontSize: 18 }}>📅</Text>
            </View>
          )}
        />

        {errors.root && (
          <View
            style={{
              backgroundColor: 'rgba(196,87,76,0.1)',
              borderWidth: 1,
              borderColor: 'rgba(196,87,76,0.2)',
              borderRadius: 8,
              paddingHorizontal: 16,
              paddingVertical: 12,
            }}
          >
            <Text style={{ fontSize: 14, color: COLORS.danger, textAlign: 'center' }}>
              {errors.root.message}
            </Text>
          </View>
        )}

        <Button label="Зберегти витрату" onPress={handleSubmit(onSubmit)} loading={isSubmitting} />
      </ScrollView>
    </View>
  );
}
