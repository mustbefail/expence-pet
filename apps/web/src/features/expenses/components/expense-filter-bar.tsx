import type { Category } from '@expense-pet/shared';
import { cn } from '@/shared/utils/cn';

type Props = {
  month: string;
  onMonthChange: (month: string) => void;
  categories: Category[] | undefined;
  selected: number[];
  onToggle: (id: number) => void;
};

export function ExpenseFilterBar({ month, onMonthChange, categories, selected, onToggle }: Props) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <input
        type="month"
        value={month}
        onChange={(e) => onMonthChange(e.target.value)}
        aria-label="Місяць"
        className="rounded-[var(--radius-md)] border border-border bg-surface px-3 py-1.5 text-sm text-text-primary outline-none focus:border-accent"
      />
      {!!categories?.length && (
        <div className="flex flex-wrap gap-1.5">
          {categories.map((category) => {
            const active = selected.includes(category.id);
            return (
              <button
                key={category.id}
                type="button"
                onClick={() => onToggle(category.id)}
                aria-pressed={active}
                className={cn(
                  'rounded-full border px-3 py-1 text-xs transition-colors',
                  active
                    ? 'border-accent bg-accent text-white'
                    : 'border-border text-text-secondary hover:border-accent hover:text-accent',
                )}
              >
                {category.title}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
