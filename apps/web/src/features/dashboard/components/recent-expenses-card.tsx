import type { Expense } from '@expense-pet/shared';
import Link from 'next/link';
import { categoryKeyFromTitle } from '@/shared/category/category-config';
import { formatUAH } from '@/shared/format';
import { Card, CategoryIcon, EmptyState } from '@/shared/ui';

type Props = {
  expenses: Expense[] | undefined;
  isLoading: boolean;
  isError: boolean;
};

const SKELETON_KEYS = ['a', 'b', 'c', 'd'];

function formatDay(date: Expense['date']): string {
  return new Date(date).toLocaleDateString('uk-UA', { day: 'numeric', month: 'short' });
}

export function RecentExpensesCard({ expenses, isLoading, isError }: Props) {
  return (
    <Card>
      <div className="mb-4 flex items-center justify-between">
        <h2 className="font-semibold text-base text-text-primary">Останні витрати</h2>
        <Link href="/expenses" className="text-accent text-sm hover:underline">
          Усі
        </Link>
      </div>

      {isLoading ? (
        <ul className="divide-y divide-border">
          {SKELETON_KEYS.map((key) => (
            <li key={key} className="flex items-center gap-3 py-3">
              <div className="h-9 w-9 shrink-0 animate-pulse rounded-[var(--radius-md)] bg-surface-sunken" />
              <div className="flex-1 space-y-1.5">
                <div className="h-3 w-1/3 animate-pulse rounded-full bg-surface-sunken" />
                <div className="h-2.5 w-1/2 animate-pulse rounded-full bg-surface-sunken" />
              </div>
            </li>
          ))}
        </ul>
      ) : isError ? (
        <p className="text-danger text-sm">Не вдалося завантажити витрати.</p>
      ) : !expenses?.length ? (
        <EmptyState
          title="Ще немає витрат"
          description="Додай першу витрату, щоб кіт почав спостерігати."
        />
      ) : (
        <ul className="divide-y divide-border">
          {expenses.map((expense) => (
            <li key={expense.id}>
              <Link
                href={`/expenses/${expense.id}`}
                className="flex items-center gap-3 py-2.5 transition-opacity hover:opacity-80"
              >
                <CategoryIcon cat={categoryKeyFromTitle(expense.category.title)} size={36} />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium text-sm text-text-primary">
                    {expense.category.title}
                  </p>
                  <p className="truncate text-text-muted text-xs">
                    {expense.description ?? formatDay(expense.date)}
                  </p>
                </div>
                <span className="shrink-0 font-medium text-danger text-sm tabular-nums">
                  {formatUAH(-Number(expense.amount))}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
