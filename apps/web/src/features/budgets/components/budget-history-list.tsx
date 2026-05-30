import type { Budget } from '@expense-pet/shared';
import { BudgetHistoryItem } from './budget-history-item';

type Props = {
  budgets: Budget[];
  onDelete: (month: string) => void;
};

export function BudgetHistoryList({ budgets, onDelete }: Props) {
  return (
    <ul className="divide-y divide-border">
      {budgets.map((budget) => (
        <BudgetHistoryItem key={budget.id} budget={budget} onDelete={onDelete} />
      ))}
    </ul>
  );
}
