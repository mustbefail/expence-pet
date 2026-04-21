'use client';

import { type UpdateExpenseInput, updateExpenseSchema } from '@expense-pet/shared';
import { zodResolver } from '@hookform/resolvers/zod';
import { Sparkles, Trash2 } from 'lucide-react';
import { useParams, useRouter } from 'next/navigation';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useExpenseComment, useExpenseCommentStream } from '@/features/ai/api';
import { useCategories } from '@/features/categories/api';
import { useDeleteExpense, useExpense, useUpdateExpense } from '@/features/expenses/api';
import { ApiError } from '@/shared/api/api-error';
import { Button, Card, Dialog, FormField, Input, PageHeader, Select, Spinner } from '@/shared/ui';

function formatCurrency(amount: number, currency = 'UAH') {
  return new Intl.NumberFormat('uk-UA', { style: 'currency', currency }).format(amount);
}

export default function ExpenseDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [editing, setEditing] = useState(false);

  const { data: expense, isLoading } = useExpense(id);
  const { data: categories } = useCategories();
  const updateExpense = useUpdateExpense(id);
  const deleteExpense = useDeleteExpense();
  const { data: existingComment } = useExpenseComment(id);
  const {
    text: streamText,
    isLoading: streaming,
    start: startStream,
  } = useExpenseCommentStream(id);

  const {
    register,
    control,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<UpdateExpenseInput>({ resolver: zodResolver(updateExpenseSchema) });

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  if (!expense) return <p className="text-ink-3">Expense not found.</p>;

  const onEdit = () => {
    const d = new Date(expense.date);
    reset({
      amount: Number(expense.amount),
      categoryId: expense.category.id,
      description: expense.description ?? undefined,
      date: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`,
    });
    setEditing(true);
  };

  const onSave = async (data: UpdateExpenseInput) => {
    try {
      await updateExpense.mutateAsync(data);
      setEditing(false);
    } catch (err) {
      setError('root', { message: err instanceof ApiError ? err.message : 'Save failed' });
    }
  };

  const onDelete = async () => {
    await deleteExpense.mutateAsync(id);
    router.push('/expenses');
  };

  const aiComment = streamText || existingComment?.content;

  return (
    <div className="max-w-lg space-y-4">
      <PageHeader
        title="Expense"
        back={() => router.back()}
        actions={
          !editing && (
            <div className="flex gap-2">
              <Button variant="secondary" onClick={onEdit}>
                Edit
              </Button>
              <Button variant="danger" onClick={() => setConfirmDelete(true)}>
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          )
        }
      />

      {!editing ? (
        <Card className="space-y-3">
          <div>
            <p className="text-ink-3 text-xs">Amount</p>
            <p className="font-bold text-2xl text-ink-1">
              {formatCurrency(Number(expense.amount))}
            </p>
          </div>
          <div>
            <p className="text-ink-3 text-xs">Category</p>
            <p className="font-medium text-ink-1 text-sm">{expense.category.title}</p>
          </div>
          <div>
            <p className="text-ink-3 text-xs">Date</p>
            <p className="text-ink-1 text-sm">
              {new Date(expense.date).toLocaleDateString('uk-UA')}
            </p>
          </div>
          {expense.description && (
            <div>
              <p className="text-ink-3 text-xs">Description</p>
              <p className="text-ink-1 text-sm">{expense.description}</p>
            </div>
          )}
        </Card>
      ) : (
        <Card>
          <form onSubmit={handleSubmit(onSave)} className="flex flex-col gap-4">
            <FormField label="Amount" error={errors.amount?.message}>
              <Input
                type="number"
                step="0.01"
                error={!!errors.amount}
                {...register('amount', { valueAsNumber: true })}
              />
            </FormField>
            <FormField label="Category" error={errors.categoryId?.message}>
              <Controller
                control={control}
                name="categoryId"
                render={({ field }) => (
                  <Select
                    {...field}
                    value={field.value ?? ''}
                    onChange={(e) => field.onChange(Number(e.target.value))}
                  >
                    {categories?.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.title}
                      </option>
                    ))}
                  </Select>
                )}
              />
            </FormField>
            <FormField label="Date" error={errors.date?.message}>
              <Input type="date" {...register('date')} />
            </FormField>
            <FormField label="Description">
              <Input placeholder="Optional note" {...register('description')} />
            </FormField>
            {errors.root && <p className="text-danger text-sm">{errors.root.message}</p>}
            <div className="flex gap-3">
              <Button
                variant="secondary"
                type="button"
                onClick={() => setEditing(false)}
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
      )}

      {/* AI comment */}
      <Card>
        <div className="mb-3 flex items-center justify-between">
          <div className="flex items-center gap-2 font-medium text-ink-2 text-sm">
            <Sparkles className="h-4 w-4 text-accent" />
            AI comment
          </div>
          <Button variant="ghost" onClick={startStream} loading={streaming} className="text-xs">
            {existingComment ? 'Refresh' : 'Generate'}
          </Button>
        </div>
        {aiComment ? (
          <p className="text-ink-2 text-sm leading-relaxed">{aiComment}</p>
        ) : (
          <p className="text-ink-3 text-sm">No comment yet. Click Generate to create one.</p>
        )}
      </Card>

      <Dialog
        open={confirmDelete}
        title="Delete expense?"
        description="This action cannot be undone."
        confirmLabel="Delete"
        confirmVariant="danger"
        onConfirm={onDelete}
        onCancel={() => setConfirmDelete(false)}
        loading={deleteExpense.isPending}
      />
    </div>
  );
}
