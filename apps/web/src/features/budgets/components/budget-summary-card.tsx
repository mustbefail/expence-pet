import type { Budget } from '@expense-pet/shared';
import { formatUAH } from '@/shared/format';
import { Button, Card } from '@/shared/ui';
import { cn } from '@/shared/utils/cn';
import { BudgetBar } from './budget-bar';

type Props = {
  month: string;
  budget: Budget | null | undefined;
  spent: number;
  isLoading: boolean;
  onChangeLimit: () => void;
};

export function BudgetSummaryCard({ month, budget, spent, isLoading, onChangeLimit }: Props) {
  const limit = budget ? Number(budget.amount) : 0;
  const remaining = limit - spent;
  const overspent = remaining < 0;

  return (
    <Card padding="lg">
      <div className="flex items-center justify-between gap-3">
        <p className="text-text-muted text-xs uppercase tracking-wide">Бюджет · {month}</p>
        <Button variant="ghost" size="sm" onClick={onChangeLimit}>
          {limit > 0 ? 'Змінити ліміт' : 'Встановити ліміт'}
        </Button>
      </div>

      {isLoading ? (
        <div className="mt-3 h-8 w-48 animate-pulse rounded-full bg-surface-sunken" />
      ) : limit > 0 ? (
        <>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-semibold text-3xl text-text-primary tabular-nums">
              {formatUAH(spent)}
            </span>
            <span className="text-sm text-text-secondary tabular-nums">/ {formatUAH(limit)}</span>
          </div>
          <div className="mt-4">
            <BudgetBar spent={spent} limit={limit} big />
          </div>
          <p className={cn('mt-3 text-sm', overspent ? 'text-danger' : 'text-text-secondary')}>
            {overspent ? `Перевитрата ${formatUAH(-remaining)}` : `Залишок ${formatUAH(remaining)}`}
          </p>
        </>
      ) : (
        <p className="mt-2 text-sm text-text-secondary">Ліміт на цей місяць ще не встановлено.</p>
      )}
    </Card>
  );
}
