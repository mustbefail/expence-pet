import type { Expense } from '@expense-pet/shared';
import { Card, IconCheck } from '@/shared/ui';
import { cn } from '@/shared/utils/cn';

type Props = {
  expenses: Expense[] | undefined;
  isLoading: boolean;
};

function isToday(date: Expense['date']): boolean {
  const d = new Date(date);
  const now = new Date();
  return (
    d.getFullYear() === now.getFullYear() &&
    d.getMonth() === now.getMonth() &&
    d.getDate() === now.getDate()
  );
}

export function DailyTaskCard({ expenses, isLoading }: Props) {
  if (isLoading) {
    return <div className="h-[84px] animate-pulse rounded-[var(--radius-lg)] bg-surface-sunken" />;
  }

  const done = (expenses ?? []).some((expense) => isToday(expense.date));

  return (
    <Card>
      <p className="text-text-muted text-xs uppercase tracking-wide">Звичка дня</p>
      <div className="mt-3 flex items-center gap-3">
        <span
          className={cn(
            'flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--radius-md)]',
            done ? 'bg-success-soft text-success' : 'bg-surface-sunken text-text-muted',
          )}
        >
          <IconCheck size={18} />
        </span>
        <div>
          <p className="font-medium text-sm text-text-primary">Запиши витрату сьогодні</p>
          <p className="text-text-secondary text-xs">
            {done ? 'Виконано — так тримати!' : 'Ще нічого не записано сьогодні'}
          </p>
        </div>
      </div>
    </Card>
  );
}
