'use client';

import type { CreateExpenseInput, Expense } from '@expense-pet/shared';
import { useParams, useRouter } from 'next/navigation';
import { useState } from 'react';
import { useExpenseComment, useExpenseCommentStream } from '@/features/ai/api';
import { useCategories } from '@/features/categories/api';
import { ExpenseForm } from '@/features/expenses';
import { useDeleteExpense, useExpense, useUpdateExpense } from '@/features/expenses/api';
import { ApiError } from '@/shared/api/api-error';
import { categoryKeyFromTitle } from '@/shared/category/category-config';
import { formatUAH } from '@/shared/format';
import { Button, Card, CategoryIcon, Dialog, IconSparkle, PageHeader, Spinner } from '@/shared/ui';

function toDateString(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function formatFullDate(date: Expense['date']): string {
  return new Date(date).toLocaleDateString('uk-UA', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export default function ExpenseDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [editing, setEditing] = useState(false);
  const [rootError, setRootError] = useState<string>();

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

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  if (!expense) {
    return <p className="text-sm text-text-muted">Витрату не знайдено.</p>;
  }

  const onSave = async (data: CreateExpenseInput) => {
    setRootError(undefined);
    try {
      await updateExpense.mutateAsync(data);
      setEditing(false);
    } catch (err) {
      setRootError(err instanceof ApiError ? err.message : 'Не вдалося зберегти');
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
        title="Витрата"
        back={() => router.back()}
        actions={
          !editing && (
            <div className="flex gap-2">
              <Button variant="secondary" onClick={() => setEditing(true)}>
                Редагувати
              </Button>
              <Button variant="danger" onClick={() => setConfirmDelete(true)}>
                Видалити
              </Button>
            </div>
          )
        }
      />

      {editing ? (
        <Card>
          <ExpenseForm
            key={expense.id}
            categories={categories ?? []}
            defaultValues={{
              amount: Number(expense.amount),
              categoryId: expense.category.id,
              description: expense.description ?? undefined,
              date: toDateString(new Date(expense.date)),
              impression: expense.impression ?? undefined,
            }}
            submitLabel="Зберегти"
            submitting={updateExpense.isPending}
            rootError={rootError}
            onSubmit={onSave}
            onCancel={() => setEditing(false)}
          />
        </Card>
      ) : (
        <Card className="space-y-4">
          <div className="flex items-center gap-3">
            <CategoryIcon cat={categoryKeyFromTitle(expense.category.title)} size={44} />
            <div>
              <p className="font-semibold text-2xl text-text-primary tabular-nums">
                {formatUAH(-Number(expense.amount))}
              </p>
              <p className="text-sm text-text-secondary">{expense.category.title}</p>
            </div>
          </div>
          <p className="text-sm text-text-muted">{formatFullDate(expense.date)}</p>
          {expense.description && (
            <p className="text-sm text-text-primary">{expense.description}</p>
          )}
        </Card>
      )}

      <Card>
        <div className="mb-3 flex items-center justify-between">
          <span className="flex items-center gap-2 font-medium text-sm text-text-secondary">
            <IconSparkle size={16} /> Коментар кота
          </span>
          <Button variant="ghost" onClick={startStream} loading={streaming}>
            {existingComment ? 'Оновити' : 'Згенерувати'}
          </Button>
        </div>
        {aiComment ? (
          <p className="text-sm text-text-primary leading-relaxed">{aiComment}</p>
        ) : (
          <p className="text-sm text-text-muted">Коментаря ще немає. Натисни «Згенерувати».</p>
        )}
      </Card>

      <Dialog
        open={confirmDelete}
        title="Видалити витрату?"
        description="Цю дію не можна скасувати."
        confirmLabel="Видалити"
        cancelLabel="Скасувати"
        confirmVariant="danger"
        onConfirm={onDelete}
        onCancel={() => setConfirmDelete(false)}
        loading={deleteExpense.isPending}
      />
    </div>
  );
}
