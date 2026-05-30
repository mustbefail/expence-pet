import type { Expense } from '@expense-pet/shared';
import Link from 'next/link';
import { categoryKeyFromTitle } from '@/shared/category/category-config';
import { formatUAH } from '@/shared/format';
import { CategoryIcon } from '@/shared/ui';

export function ExpenseListItem({ expense }: { expense: Expense }) {
  return (
    <Link
      href={`/expenses/${expense.id}`}
      className="flex items-center gap-3 py-2.5 transition-opacity hover:opacity-80"
    >
      <CategoryIcon cat={categoryKeyFromTitle(expense.category.title)} size={36} />
      <div className="min-w-0 flex-1">
        <p className="truncate font-medium text-sm text-text-primary">{expense.category.title}</p>
        {expense.description && (
          <p className="truncate text-text-muted text-xs">{expense.description}</p>
        )}
      </div>
      <span className="shrink-0 font-medium text-danger text-sm tabular-nums">
        {formatUAH(-Number(expense.amount))}
      </span>
    </Link>
  );
}
