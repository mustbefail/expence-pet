'use client';

import type { CreateExpenseInput, Expense } from '@expense-pet/shared';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useAIStream } from '@/features/ai';
import { useCurrentBudget } from '@/features/budgets/api';
import { useCategories } from '@/features/categories/api';
import { ExpenseForm } from '@/features/expenses';
import { useCreateExpense } from '@/features/expenses/api';
import { ApiError } from '@/shared/api/api-error';
import { formatUAH } from '@/shared/format';
import { Button, Card, PageHeader, Spinner } from '@/shared/ui';

function toDateString(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export default function NewExpensePage() {
  const router = useRouter();
  const { data: categories, isLoading: loadingCats } = useCategories();
  const { data: budget } = useCurrentBudget();
  const createExpense = useCreateExpense();
  const [created, setCreated] = useState<Expense | null>(null);
  const [rootError, setRootError] = useState<string>();
  const stream = useAIStream(created?.id ?? '');

  useEffect(() => {
    if (created?.id) stream.start();
  }, [created?.id, stream.start]);

  const onSubmit = async (data: CreateExpenseInput) => {
    setRootError(undefined);
    try {
      const expense = await createExpense.mutateAsync(data);
      setCreated(expense);
    } catch (err) {
      setRootError(err instanceof ApiError ? err.message : 'Не вдалося зберегти витрату');
    }
  };

  if (loadingCats) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  if (created) {
    return (
      <div className="max-w-lg space-y-4">
        <PageHeader title="Витрату додано" />
        <Card className="space-y-1">
          <p className="text-text-muted text-xs uppercase tracking-wide">
            {created.category.title}
          </p>
          <p className="font-semibold text-2xl text-text-primary tabular-nums">
            {formatUAH(-Number(created.amount))}
          </p>
        </Card>
        <Card>
          <p className="mb-2 font-medium text-sm text-text-secondary">🐾 Кіт коментує</p>
          {stream.error ? (
            <p className="text-sm text-text-muted">
              Кіт зараз мовчить. Коментар можна переглянути на сторінці витрати.
            </p>
          ) : stream.isStreaming && !stream.text ? (
            <Spinner size="sm" />
          ) : (
            <p className="text-sm text-text-primary leading-relaxed">{stream.text}</p>
          )}
        </Card>
        <div className="flex gap-3">
          <Button
            variant="secondary"
            className="flex-1"
            onClick={() => {
              stream.reset();
              setCreated(null);
            }}
          >
            Додати ще
          </Button>
          <Button className="flex-1" onClick={() => router.push('/expenses')}>
            До витрат
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-lg">
      <PageHeader title="Нова витрата" back={() => router.back()} />
      <Card>
        <ExpenseForm
          categories={categories ?? []}
          defaultValues={{ date: toDateString(new Date()) }}
          budgetLimit={budget ? Number(budget.amount) : undefined}
          submitLabel="Зберегти"
          submitting={createExpense.isPending}
          rootError={rootError}
          onSubmit={onSubmit}
          onCancel={() => router.back()}
        />
      </Card>
    </div>
  );
}
