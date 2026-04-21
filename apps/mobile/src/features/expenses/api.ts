import type { CreateExpenseInput, ExpensesList } from '@expense-pet/shared';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { http } from '@/shared/api/http-client';

export const expenseKeys = {
  all: ['expenses'] as const,
  list: (params?: { month?: string }) => [...expenseKeys.all, 'list', params ?? {}] as const,
  monthlySpent: (month: string) => [...expenseKeys.all, 'monthly-spent', month] as const,
};

export function useExpenses() {
  return useQuery({
    queryKey: expenseKeys.list(),
    queryFn: () => http.get<ExpensesList>('/expenses'),
  });
}

export function useMonthlySpent() {
  const month = new Date().toISOString().slice(0, 7);
  return useQuery({
    queryKey: expenseKeys.monthlySpent(month),
    queryFn: () => http.get<ExpensesList>(`/expenses?month=${month}`),
    select: (data) => data.expenses.reduce((sum, e) => sum + Number(e.amount), 0),
  });
}

export function useCreateExpense() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateExpenseInput) => http.post('/expenses', data),
    onSuccess: () => qc.invalidateQueries({ queryKey: expenseKeys.all }),
  });
}
