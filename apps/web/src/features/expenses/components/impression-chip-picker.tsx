import type { ExpenseImpression } from '@expense-pet/shared';
import { expenseImpressionOptions } from '@expense-pet/shared';
import { cn } from '@/shared/utils/cn';
import { IMPRESSION_LABELS } from '../expenses.constants';

type Props = {
  value: ExpenseImpression | null | undefined;
  onChange: (value: ExpenseImpression | undefined) => void;
  labelId?: string;
};

export function ImpressionChipPicker({ value, onChange, labelId }: Props) {
  return (
    // biome-ignore lint/a11y/useSemanticElements: <fieldset> default border/padding breaks flex-wrap chip layout
    <div role="group" aria-labelledby={labelId} className="flex flex-wrap gap-2">
      {expenseImpressionOptions.map((option) => {
        const active = value === option;
        return (
          <button
            key={option}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(active ? undefined : option)}
            className={cn(
              'rounded-[var(--radius-md)] border px-3 py-1.5 text-sm transition-colors',
              active
                ? 'border-accent bg-accent text-white'
                : 'border-border bg-surface-sunken text-text-secondary hover:border-border-strong',
            )}
          >
            {IMPRESSION_LABELS[option]}
          </button>
        );
      })}
    </div>
  );
}
