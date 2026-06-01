'use client';

import { type Category, type CreateExpenseInput, createExpenseSchema } from '@expense-pet/shared';
import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Button, FormField, Input } from '@/shared/ui';
import { isBigExpense } from '../utils/threshold-check';
import { AmountInput } from './amount-input';
import { CategoryPicker } from './category-picker';
import { ImpressionChipPicker } from './impression-chip-picker';
import { StopScreenModal } from './stop-screen-modal';

type Props = {
  categories: Category[];
  defaultValues?: Partial<CreateExpenseInput>;
  budgetLimit?: number;
  submitLabel?: string;
  submitting?: boolean;
  rootError?: string;
  onSubmit: (data: CreateExpenseInput) => void | Promise<void>;
  onCancel: () => void;
};

export function ExpenseForm({
  categories,
  defaultValues,
  budgetLimit,
  submitLabel = 'Зберегти',
  submitting,
  rootError,
  onSubmit,
  onCancel,
}: Props) {
  const [pending, setPending] = useState<CreateExpenseInput | null>(null);

  const {
    register,
    control,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<CreateExpenseInput>({
    resolver: zodResolver(createExpenseSchema),
    defaultValues,
    mode: 'onTouched',
  });

  const amount = Number(watch('amount')) || 0;
  const big = budgetLimit ? isBigExpense(amount, budgetLimit) : false;

  const submit = (data: CreateExpenseInput) => {
    if (budgetLimit && isBigExpense(data.amount, budgetLimit)) {
      setPending(data);
      return;
    }
    return onSubmit(data);
  };

  const confirmPending = () => {
    const data = pending;
    setPending(null);
    if (data) onSubmit(data);
  };

  return (
    <>
      <form onSubmit={handleSubmit(submit)} className="flex flex-col gap-5">
        <FormField label="Сума" error={errors.amount?.message} required>
          <AmountInput
            big={big}
            error={!!errors.amount}
            {...register('amount', { valueAsNumber: true })}
          />
          {big && (
            <p className="mt-1 text-warning text-xs">Велика витрата — кіт уважно подивиться 🐾</p>
          )}
        </FormField>

        <FormField
          label="Категорія"
          htmlFor="expense-category"
          error={errors.categoryId?.message}
          required
        >
          <Controller
            control={control}
            name="categoryId"
            render={({ field }) => (
              <CategoryPicker
                categories={categories}
                value={field.value}
                onChange={field.onChange}
                error={!!errors.categoryId}
                labelId="expense-category-label"
              />
            )}
          />
        </FormField>

        <FormField label="Враження" htmlFor="expense-impression">
          <Controller
            control={control}
            name="impression"
            render={({ field }) => (
              <ImpressionChipPicker
                value={field.value}
                onChange={field.onChange}
                labelId="expense-impression-label"
              />
            )}
          />
        </FormField>

        <FormField label="Дата" error={errors.date?.message} required>
          <Input type="date" error={!!errors.date} {...register('date')} />
        </FormField>

        <FormField label="Опис" error={errors.description?.message}>
          <Input
            placeholder="Необовʼязково"
            error={!!errors.description}
            {...register('description')}
          />
        </FormField>

        {rootError && (
          <p role="alert" className="text-danger text-sm">
            {rootError}
          </p>
        )}

        <div className="flex gap-3 pt-1">
          <Button variant="secondary" type="button" onClick={onCancel} className="flex-1">
            Скасувати
          </Button>
          <Button type="submit" loading={submitting} className="flex-1">
            {submitLabel}
          </Button>
        </div>
      </form>

      <StopScreenModal
        open={pending !== null}
        amount={pending?.amount ?? 0}
        budgetLimit={budgetLimit ?? 0}
        onConfirm={confirmPending}
        onCancel={() => setPending(null)}
      />
    </>
  );
}
