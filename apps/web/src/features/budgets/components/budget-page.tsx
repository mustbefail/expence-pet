'use client';

import { useState } from 'react';
import { useExpenses } from '@/features/expenses/api';
import { Card, Dialog, EmptyState, PageHeader, Spinner } from '@/shared/ui';
import { useBudgets, useCurrentBudget, useDeleteBudget } from '../api';
import { MONTH_EXPENSES_LIMIT } from '../budgets.constants';
import { BudgetHistoryList } from './budget-history-list';
import { BudgetLimitModal } from './budget-limit-modal';
import { BudgetSummaryCard } from './budget-summary-card';

function getCurrentMonth(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
}

export function BudgetPage() {
  const currentMonth = getCurrentMonth();
  const { data: budget, isLoading: loadingCurrent } = useCurrentBudget();
  const { data: budgets, isLoading: loadingAll } = useBudgets();
  const monthExpenses = useExpenses({ month: currentMonth, limit: MONTH_EXPENSES_LIMIT });
  const deleteBudget = useDeleteBudget();

  const [showLimit, setShowLimit] = useState(false);
  const [deleteMonth, setDeleteMonth] = useState<string | null>(null);

  if (loadingCurrent || loadingAll) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  const spent = (monthExpenses.data?.expenses ?? []).reduce((sum, e) => sum + Number(e.amount), 0);
  const limit = budget ? Number(budget.amount) : 0;
  const history = (budgets ?? []).filter((b) => b.month !== currentMonth);

  return (
    <div className="space-y-6">
      <PageHeader title="Бюджет" />

      <BudgetSummaryCard
        month={currentMonth}
        budget={budget}
        spent={spent}
        isLoading={monthExpenses.isLoading}
        onChangeLimit={() => setShowLimit(true)}
      />

      <div>
        <h2 className="mb-2 px-1 font-semibold text-text-primary">Історія</h2>
        {!history.length ? (
          <EmptyState title="Ще немає історії" description="Минулі бюджети зʼявляться тут." />
        ) : (
          <Card padding="sm">
            <BudgetHistoryList budgets={history} onDelete={setDeleteMonth} />
          </Card>
        )}
      </div>

      <BudgetLimitModal
        open={showLimit}
        month={currentMonth}
        currentAmount={limit || undefined}
        onClose={() => setShowLimit(false)}
      />

      <Dialog
        open={deleteMonth !== null}
        title={`Видалити бюджет ${deleteMonth ?? ''}?`}
        description="Цю дію не можна скасувати."
        confirmLabel="Видалити"
        cancelLabel="Скасувати"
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
