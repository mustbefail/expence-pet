import type { Budget } from '@expense-pet/shared';
import Link from 'next/link';
import { BudgetBar } from '@/features/budgets';
import { formatUAH } from '@/shared/format';
import { Card } from '@/shared/ui';
import { cn } from '@/shared/utils/cn';

type Props = {
  budget: Budget | null | undefined;
  spent: number | undefined;
  isLoading: boolean;
  isError: boolean;
};

function daysLeftInMonth(): number {
  const now = new Date();
  const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  return lastDay - now.getDate();
}

export function BudgetOverviewCard({ budget, spent, isLoading, isError }: Props) {
  if (isLoading) {
    return (
      <Card padding="lg">
        <div className="h-3 w-28 animate-pulse rounded-full bg-surface-sunken" />
        <div className="mt-3 h-8 w-52 animate-pulse rounded-full bg-surface-sunken" />
        <div className="mt-5 h-3 w-full animate-pulse rounded-full bg-surface-sunken" />
      </Card>
    );
  }

  if (isError) {
    return (
      <Card padding="lg">
        <p className="text-danger text-sm">Не вдалося завантажити бюджет.</p>
      </Card>
    );
  }

  const spentAmount = spent ?? 0;
  const limit = budget ? Number(budget.amount) : 0;

  if (limit <= 0) {
    return (
      <Card padding="lg">
        <p className="text-text-muted text-xs uppercase tracking-wide">Бюджет цього місяця</p>
        <p className="mt-2 text-sm text-text-secondary">
          Ліміт ще не встановлено.{' '}
          <Link href="/budgets" className="font-medium text-accent hover:underline">
            Встановити
          </Link>
        </p>
        {spentAmount > 0 && (
          <p className="mt-3 font-semibold text-2xl text-text-primary tabular-nums">
            Витрачено {formatUAH(spentAmount)}
          </p>
        )}
      </Card>
    );
  }

  const remaining = limit - spentAmount;
  const overspent = remaining < 0;

  return (
    <Card padding="lg">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-text-muted text-xs uppercase tracking-wide">Бюджет цього місяця</p>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="font-semibold text-3xl text-text-primary tabular-nums">
              {formatUAH(spentAmount)}
            </span>
            <span className="text-sm text-text-secondary tabular-nums">/ {formatUAH(limit)}</span>
          </div>
        </div>
        <div className="text-right">
          <p className="text-text-muted text-xs uppercase tracking-wide">Залишок</p>
          <p
            className={cn(
              'mt-1 font-semibold text-2xl tabular-nums',
              overspent ? 'text-danger' : 'text-success',
            )}
          >
            {formatUAH(remaining)}
          </p>
          <p className="mt-0.5 text-text-muted text-xs">{daysLeftInMonth()} дн. до кінця місяця</p>
        </div>
      </div>
      <div className="mt-4">
        <BudgetBar spent={spentAmount} limit={limit} big />
      </div>
    </Card>
  );
}
