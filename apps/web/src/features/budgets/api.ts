import type { Budget, SetBudgetInput } from '@expense-pet/shared';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { http } from '@/shared/api/http-client';

export const budgetKeys = {
  all: ['budgets'] as const,
  current: ['budgets', 'current'] as const,
  list: ['budgets', 'all'] as const,
  byMonth: (month: string) => ['budgets', 'month', month] as const,
};

export function useCurrentBudget() {
  return useQuery({
    queryKey: budgetKeys.current,
    queryFn: () => http.get<{ budget: Budget | null }>('/budgets/current').then((r) => r.budget),
  });
}

export function useBudgets() {
  return useQuery({
    queryKey: budgetKeys.list,
    queryFn: () => http.get<{ budgets: Budget[] }>('/budgets/').then((r) => r.budgets),
  });
}

export function useBudgetByMonth(month: string) {
  return useQuery({
    queryKey: budgetKeys.byMonth(month),
    queryFn: () => http.get<{ budget: Budget }>(`/budgets/${month}`).then((r) => r.budget),
    enabled: !!month,
  });
}

export function useSetBudget() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: SetBudgetInput) =>
      http.put<{ budget: Budget }>('/budgets/', data).then((r) => r.budget),
    onSuccess: () => qc.invalidateQueries({ queryKey: budgetKeys.all }),
  });
}

export function useDeleteBudget() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (month: string) =>
      http.del<{ budget: Budget }>(`/budgets/${month}`).then((r) => r.budget),
    onSuccess: () => qc.invalidateQueries({ queryKey: budgetKeys.all }),
  });
}

export function useSettleBudgets() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => http.post<{ settled: number; newBalance: number }>('/budgets/settle'),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['user', 'me'] }),
  });
}
