import { formatUAH } from '@/shared/format';
import type { ExpenseDayGroup as DayGroup } from '../utils/group-by-day';
import { ExpenseListItem } from './expense-list-item';

function formatDayHeader(isoDate: string): string {
  return new Date(isoDate).toLocaleDateString('uk-UA', {
    weekday: 'short',
    day: 'numeric',
    month: 'long',
  });
}

export function ExpenseDayGroup({ group }: { group: DayGroup }) {
  return (
    <div>
      <div className="flex items-center justify-between px-1 pb-1">
        <span className="text-text-muted text-xs">{formatDayHeader(group.date)}</span>
        <span className="text-text-muted text-xs tabular-nums">{formatUAH(group.subtotal)}</span>
      </div>
      <ul className="divide-y divide-border">
        {group.items.map((expense) => (
          <li key={expense.id}>
            <ExpenseListItem expense={expense} />
          </li>
        ))}
      </ul>
    </div>
  );
}
