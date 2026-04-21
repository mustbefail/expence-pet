import type { Budget } from '@expense-pet/shared';
import { useQuery } from '@tanstack/react-query';
import { http } from '@/shared/api/http-client';

export const budgetKeys = {
  current: ['budget'] as const,
};

export function useBudget() {
  return useQuery({
    queryKey: budgetKeys.current,
    queryFn: () => http.get<{ budget: Budget | null }>('/budgets/current'),
    select: (data) => data.budget,
  });
}
