'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useExpenses } from '@/features/expenses/api';
import { PageHeader, Spinner } from '@/shared/ui';
import { useBudgets } from '../api';
import { MONTH_EXPENSES_LIMIT } from '../budgets.constants';
import { BudgetLimitModal } from './budget-limit-modal';
import { BudgetSummaryCard } from './budget-summary-card';

export function BudgetMonthView({ month }: { month: string }) {
  const router = useRouter();
  const { data: budgets, isLoading } = useBudgets();
  const monthExpenses = useExpenses({ month, limit: MONTH_EXPENSES_LIMIT });
  const [showLimit, setShowLimit] = useState(false);

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  const budget = budgets?.find((b) => b.month === month) ?? null;
  const spent = (monthExpenses.data?.expenses ?? []).reduce((sum, e) => sum + Number(e.amount), 0);
  const limit = budget ? Number(budget.amount) : 0;

  return (
    <div className="max-w-lg space-y-4">
      <PageHeader title={`Бюджет · ${month}`} back={() => router.back()} />

      <BudgetSummaryCard
        month={month}
        budget={budget}
        spent={spent}
        isLoading={monthExpenses.isLoading}
        onChangeLimit={() => setShowLimit(true)}
      />

      <BudgetLimitModal
        open={showLimit}
        month={month}
        currentAmount={limit || undefined}
        onClose={() => setShowLimit(false)}
      />
    </div>
  );
}
