'use client';

import { useAIObservations } from '@/features/ai';
import { useCurrentBudget } from '@/features/budgets/api';
import { useExpenses, useMonthlySpent } from '@/features/expenses/api';
import { useUser } from '@/features/user/api';
import { RECENT_EXPENSES_LIMIT } from '../dashboard.constants';

function getCurrentMonth(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
}

export function useDashboard() {
  const currentMonth = getCurrentMonth();
  const user = useUser();
  const budget = useCurrentBudget();
  const spent = useMonthlySpent(currentMonth);
  const recent = useExpenses({ limit: RECENT_EXPENSES_LIMIT, page: 1 });
  const observations = useAIObservations();

  return { currentMonth, user, budget, spent, recent, observations };
}
