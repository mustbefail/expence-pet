'use client';

import { type SetBudgetInput, setBudgetSchema } from '@expense-pet/shared';
import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useRef } from 'react';
import { useForm } from 'react-hook-form';
import { ApiError } from '@/shared/api/api-error';
import { Button, FormField, Input } from '@/shared/ui';
import { useSetBudget } from '../api';

type Props = {
  open: boolean;
  month: string;
  currentAmount?: number;
  onClose: () => void;
};

export function BudgetLimitModal({ open, month, currentAmount, onClose }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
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
    const el = ref.current;
    if (!el) return;
    if (open) {
      if (!el.open) el.showModal();
      reset({ month, amount: currentAmount });
    } else if (el.open) {
      el.close();
    }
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
    <dialog
      ref={ref}
      onClose={onClose}
      className="w-full max-w-[460px] rounded-[var(--radius-xl)] border border-[var(--color-border)] bg-[var(--color-surface)] p-8 shadow-[var(--shadow-3)] backdrop:bg-[rgba(14,14,17,.55)] backdrop:backdrop-blur-[6px] open:animate-[modal-in_280ms_cubic-bezier(0.34,1.56,0.64,1)]"
    >
      <h2 className="font-semibold text-[var(--color-text-primary)] text-lg">Ліміт бюджету</h2>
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
    </dialog>
  );
}
