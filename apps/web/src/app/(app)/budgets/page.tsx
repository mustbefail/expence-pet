'use client';

import { type SetBudgetInput, setBudgetSchema } from '@expense-pet/shared';
import { zodResolver } from '@hookform/resolvers/zod';
import { PiggyBank, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import {
  useBudgets,
  useCurrentBudget,
  useDeleteBudget,
  useSetBudget,
} from '@/features/budgets/api';
import { useExpenses } from '@/features/expenses/api';
import { ApiError } from '@/shared/api/api-error';
import {
  Button,
  Card,
  Dialog,
  EmptyState,
  FormField,
  Input,
  PageHeader,
  ProgressBar,
  Spinner,
} from '@/shared/ui';

function getCurrentMonth() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

function formatCurrency(amount: number, currency = 'UAH') {
  return new Intl.NumberFormat('uk-UA', { style: 'currency', currency }).format(amount);
}

export default function BudgetsPage() {
  const currentMonth = getCurrentMonth();
  const { data: budget, isLoading: loadingCurrent } = useCurrentBudget();
  const { data: allBudgets, isLoading: loadingAll } = useBudgets();
  const { data: expenses } = useExpenses({ month: currentMonth, limit: 100 });
  const setBudget = useSetBudget();
  const deleteBudget = useDeleteBudget();
  const [deleteMonth, setDeleteMonth] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<SetBudgetInput>({
    resolver: zodResolver(setBudgetSchema),
    defaultValues: { month: currentMonth },
  });

  const spent = expenses?.expenses.reduce((s, e) => s + Number(e.amount), 0) ?? 0;
  const budgetAmount = budget ? Number(budget.amount) : 0;

  const onSubmit = async (data: SetBudgetInput) => {
    try {
      await setBudget.mutateAsync(data);
    } catch (err) {
      setError('root', { message: err instanceof ApiError ? err.message : 'Save failed' });
    }
  };

  if (loadingCurrent || loadingAll) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Budgets" />

      {/* Current month */}
      <Card>
        <h2 className="mb-4 font-semibold text-ink-1">Current month — {currentMonth}</h2>
        {budget ? (
          <div className="space-y-2">
            <div className="flex items-baseline gap-2">
              <span className="font-bold text-2xl text-ink-1">{formatCurrency(spent)}</span>
              <span className="text-ink-3 text-sm">/ {formatCurrency(budgetAmount)}</span>
            </div>
            <ProgressBar value={spent} max={budgetAmount} />
          </div>
        ) : (
          <p className="text-ink-3 text-sm">No budget set for this month.</p>
        )}
      </Card>

      {/* Set budget form */}
      <Card>
        <h2 className="mb-4 font-semibold text-ink-1">Set budget</h2>
        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
          <div className="flex gap-3">
            <FormField label="Month" className="flex-1">
              <Input type="month" error={!!errors.month} {...register('month')} />
            </FormField>
            <FormField label="Limit" className="flex-1">
              <Input
                type="number"
                step="0.01"
                min="0.01"
                placeholder="0.00"
                error={!!errors.amount}
                {...register('amount', { valueAsNumber: true })}
              />
            </FormField>
          </div>
          {errors.root && <p className="text-danger text-sm">{errors.root.message}</p>}
          <Button type="submit" loading={isSubmitting} className="self-start">
            Save
          </Button>
        </form>
      </Card>

      {/* History */}
      {!allBudgets?.length ? (
        <EmptyState icon={PiggyBank} title="No budgets yet" />
      ) : (
        <Card padding="sm">
          <h2 className="mb-3 px-2 font-semibold text-ink-1">History</h2>
          <ul className="divide-y divide-border">
            {allBudgets.map((b) => (
              <li key={b.id} className="flex items-center justify-between px-2 py-3">
                <div>
                  <p className="font-medium text-ink-1 text-sm">{b.month}</p>
                  <p className="text-ink-3 text-xs">{formatCurrency(Number(b.amount))}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setDeleteMonth(b.month)}
                  className="rounded p-1 text-ink-3 transition-colors hover:text-danger"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </li>
            ))}
          </ul>
        </Card>
      )}

      <Dialog
        open={deleteMonth !== null}
        title={`Delete budget for ${deleteMonth}?`}
        confirmLabel="Delete"
        confirmVariant="danger"
        onConfirm={async () => {
          if (deleteMonth) {
            await deleteBudget.mutateAsync(deleteMonth);
            setDeleteMonth(null);
          }
        }}
        onCancel={() => setDeleteMonth(null)}
        loading={deleteBudget.isPending}
      />
    </div>
  );
}
