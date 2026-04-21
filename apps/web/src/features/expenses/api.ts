import type {
  CreateExpenseInput,
  Expense,
  ExpensesList,
  UpdateExpenseInput,
} from '@expense-pet/shared';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { http } from '@/shared/api/http-client';

interface ListParams {
  month?: string;
  categoriesId?: number[];
  page?: number;
  limit?: number;
}

export const expenseKeys = {
  all: ['expenses'] as const,
  list: (params: ListParams) => ['expenses', 'list', params] as const,
  detail: (id: string) => ['expenses', 'detail', id] as const,
  monthlySpent: (month: string) => ['expenses', 'monthly-spent', month] as const,
};

function buildQuery(params: ListParams): string {
  const q = new URLSearchParams();
  if (params.month) q.set('month', params.month);
  if (params.categoriesId?.length)
    params.categoriesId.forEach((id) => {
      q.append('categoriesId', String(id));
    });
  if (params.page) q.set('page', String(params.page));
  if (params.limit) q.set('limit', String(params.limit));
  const s = q.toString();
  return s ? `?${s}` : '';
}

export function useExpenses(params: ListParams = {}) {
  return useQuery({
    queryKey: expenseKeys.list(params),
    queryFn: () => http.get<ExpensesList>(`/expenses/${buildQuery(params)}`),
  });
}

export function useExpense(id: string) {
  return useQuery({
    queryKey: expenseKeys.detail(id),
    queryFn: () => http.get<{ expense: Expense }>(`/expenses/${id}`).then((r) => r.expense),
    enabled: !!id,
  });
}

export function useMonthlySpent(month: string) {
  return useQuery({
    queryKey: expenseKeys.monthlySpent(month),
    queryFn: () =>
      http
        .get<ExpensesList>(`/expenses/${buildQuery({ month, limit: 100 })}`)
        .then((r) => r.expenses.reduce((sum, e) => sum + Number(e.amount), 0)),
  });
}

export function useCreateExpense() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateExpenseInput) =>
      http.post<{ expense: Expense }>('/expenses/', data).then((r) => r.expense),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: expenseKeys.all });
      qc.invalidateQueries({ queryKey: ['budgets'] });
    },
  });
}

export function useUpdateExpense(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: UpdateExpenseInput) =>
      http.put<{ expense: Expense }>(`/expenses/${id}`, data).then((r) => r.expense),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: expenseKeys.all });
      qc.invalidateQueries({ queryKey: ['budgets'] });
    },
  });
}

export function useDeleteExpense() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) =>
      http.del<{ expense: Expense }>(`/expenses/${id}`).then((r) => r.expense),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: expenseKeys.all });
      qc.invalidateQueries({ queryKey: ['budgets'] });
    },
  });
}
