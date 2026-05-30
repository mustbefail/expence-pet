import { BIG_EXPENSE_THRESHOLD_PCT } from '../expenses.constants';

export function budgetPct(amount: number, limit: number): number {
  return limit > 0 ? (amount / limit) * 100 : 0;
}

export function isBigExpense(amount: number, limit: number): boolean {
  return budgetPct(amount, limit) > BIG_EXPENSE_THRESHOLD_PCT;
}
