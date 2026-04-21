'use client';

import { type CreateExpenseInput, createExpenseSchema } from '@expense-pet/shared';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import { Controller, useForm } from 'react-hook-form';
import { useCategories } from '@/features/categories/api';
import { useCreateExpense } from '@/features/expenses/api';
import { ApiError } from '@/shared/api/api-error';
import { Button, Card, FormField, Input, PageHeader, Select, Spinner } from '@/shared/ui';

function toDateString(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export default function NewExpensePage() {
  const router = useRouter();
  const { data: categories, isLoading: loadingCats } = useCategories();
  const createExpense = useCreateExpense();

  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<CreateExpenseInput>({
    resolver: zodResolver(createExpenseSchema),
    defaultValues: { date: toDateString(new Date()), amount: 0 },
  });

  const onSubmit = async (data: CreateExpenseInput) => {
    try {
      await createExpense.mutateAsync(data);
      router.push('/expenses');
    } catch (err) {
      setError('root', { message: err instanceof ApiError ? err.message : 'Failed to save' });
    }
  };

  if (loadingCats) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <div className="max-w-lg">
      <PageHeader title="New expense" back={() => router.back()} />
      <Card>
        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
          <FormField label="Amount" error={errors.amount?.message} required>
            <Input
              type="number"
              step="0.01"
              min="0.01"
              placeholder="0.00"
              error={!!errors.amount}
              {...register('amount', { valueAsNumber: true })}
            />
          </FormField>

          <FormField label="Category" error={errors.categoryId?.message} required>
            <Controller
              control={control}
              name="categoryId"
              render={({ field }) => (
                <Select
                  {...field}
                  value={field.value ?? ''}
                  onChange={(e) => field.onChange(Number(e.target.value))}
                  error={!!errors.categoryId}
                >
                  <option value="">Select category</option>
                  {categories?.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.title}
                    </option>
                  ))}
                </Select>
              )}
            />
          </FormField>

          <FormField label="Date" error={errors.date?.message} required>
            <Input type="date" error={!!errors.date} {...register('date')} />
          </FormField>

          <FormField label="Description" error={errors.description?.message}>
            <Input
              placeholder="Optional note"
              error={!!errors.description}
              {...register('description')}
            />
          </FormField>

          {errors.root && <p className="text-danger text-sm">{errors.root.message}</p>}

          <div className="flex gap-3 pt-2">
            <Button
              variant="secondary"
              type="button"
              onClick={() => router.back()}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button type="submit" loading={isSubmitting} className="flex-1">
              Save
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
