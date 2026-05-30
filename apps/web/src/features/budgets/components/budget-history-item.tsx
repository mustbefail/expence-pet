import type { Budget } from '@expense-pet/shared';
import Link from 'next/link';
import { formatUAH } from '@/shared/format';
import { IconClose } from '@/shared/ui';

type Props = {
  budget: Budget;
  onDelete: (month: string) => void;
};

export function BudgetHistoryItem({ budget, onDelete }: Props) {
  return (
    <li className="flex items-center justify-between gap-3 py-3">
      <Link
        href={`/budgets/${budget.month}`}
        className="min-w-0 flex-1 transition-opacity hover:opacity-80"
      >
        <p className="font-medium text-sm text-text-primary">{budget.month}</p>
        <p className="text-text-muted text-xs tabular-nums">{formatUAH(Number(budget.amount))}</p>
      </Link>
      <button
        type="button"
        onClick={() => onDelete(budget.month)}
        aria-label={`Видалити бюджет ${budget.month}`}
        className="rounded-[var(--radius-sm)] p-1.5 text-text-muted transition-colors hover:text-danger"
      >
        <IconClose size={16} />
      </button>
    </li>
  );
}
