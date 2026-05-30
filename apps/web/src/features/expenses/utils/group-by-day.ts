import type { Expense } from '@expense-pet/shared';

export type ExpenseDayGroup = {
  date: string;
  items: Expense[];
  subtotal: number;
};

function dayKey(date: Expense['date']): string {
  return new Date(date).toISOString().slice(0, 10);
}

export function groupByDay(expenses: Expense[]): ExpenseDayGroup[] {
  const map = new Map<string, Expense[]>();
  for (const expense of expenses) {
    const key = dayKey(expense.date);
    const bucket = map.get(key);
    if (bucket) bucket.push(expense);
    else map.set(key, [expense]);
  }

  return [...map.entries()]
    .map(([date, items]) => ({
      date,
      items: [...items].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()),
      subtotal: items.reduce((sum, expense) => sum + Number(expense.amount), 0),
    }))
    .sort((a, b) => (a.date < b.date ? 1 : -1));
}
