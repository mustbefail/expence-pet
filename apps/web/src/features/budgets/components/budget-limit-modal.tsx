'use client';

import { type SetBudgetInput, setBudgetSchema } from '@expense-pet/shared';
import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { ApiError } from '@/shared/api/api-error';
import { Button, FormField, Input } from '@/shared/ui';
import { Dialog } from '@/shared/ui/dialog';
import { useSetBudget } from '../api';

type Props = {
  open: boolean;
  month: string;
  currentAmount?: number;
  onClose: () => void;
};

export function BudgetLimitModal({ open, month, currentAmount, onClose }: Props) {
  const setBudget = useSetBudget();

  const {
    register,
    handleSubmit,
    setError,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<SetBudgetInput>({
    resolver: zodResolver(setBudgetSchema),
    defaultValues: { month, amount: currentAmount },
    mode: 'onTouched',
  });

  useEffect(() => {
    if (open) reset({ month, amount: currentAmount });
  }, [open, month, currentAmount, reset]);

  const onSubmit = async (data: SetBudgetInput) => {
    try {
      await setBudget.mutateAsync(data);
      onClose();
    } catch (err) {
      setError('root', { message: err instanceof ApiError ? err.message : 'Не вдалося зберегти' });
    }
  };

  return (
    <Dialog open={open} title="Ліміт бюджету" onCancel={onClose} className="max-w-[460px]">
      <form onSubmit={handleSubmit(onSubmit)} className="mt-4 flex flex-col gap-4">
        <FormField label="Місяць" error={errors.month?.message} required>
          <Input type="month" error={!!errors.month} {...register('month')} />
        </FormField>
        <FormField label="Ліміт, ₴" error={errors.amount?.message} required>
          <Input
            type="number"
            inputMode="decimal"
            step="0.01"
            min="0.01"
            placeholder="0"
            error={!!errors.amount}
            {...register('amount', { valueAsNumber: true })}
          />
        </FormField>
        {errors.root && (
          <p role="alert" className="text-danger text-sm">
            {errors.root.message}
          </p>
        )}
        <div className="flex justify-end gap-3">
          <Button variant="ghost" type="button" onClick={onClose}>
            Скасувати
          </Button>
          <Button type="submit" loading={isSubmitting}>
            Зберегти
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
