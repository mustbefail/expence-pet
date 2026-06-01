import type { Category } from '@expense-pet/shared';
import { categoryKeyFromTitle } from '@/shared/category/category-config';
import { CategoryIcon } from '@/shared/ui';
import { cn } from '@/shared/utils/cn';

type Props = {
  categories: Category[];
  value: number | undefined;
  onChange: (id: number) => void;
  error?: boolean;
  labelId?: string;
};

export function CategoryPicker({ categories, value, onChange, error, labelId }: Props) {
  return (
    <div
      role="radiogroup"
      aria-labelledby={labelId}
      className={cn(
        'grid grid-cols-3 gap-2 sm:grid-cols-4',
        error && 'rounded-[var(--radius-md)] p-1 ring-1 ring-danger',
      )}
    >
      {categories.map((category) => {
        const active = value === category.id;
        return (
          // biome-ignore lint/a11y/useSemanticElements: tile contains icon+label, native <input type="radio"> cannot host complex icon+label content
          <button
            key={category.id}
            type="button"
            role="radio"
            onClick={() => onChange(category.id)}
            aria-checked={active}
            className={cn(
              'flex flex-col items-center gap-1.5 rounded-[var(--radius-md)] border p-2.5 transition-colors',
              active ? 'border-accent bg-accent-soft' : 'border-border hover:border-border-strong',
            )}
          >
            <CategoryIcon cat={categoryKeyFromTitle(category.title)} size={28} />
            <span
              className={cn(
                'w-full truncate text-center text-xs',
                active ? 'font-medium text-accent-fg' : 'text-text-secondary',
              )}
            >
              {category.title}
            </span>
          </button>
        );
      })}
    </div>
  );
}
