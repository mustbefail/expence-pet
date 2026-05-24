import { cn } from '@/shared/utils/cn';

export type Props = {
  value: number;
  dotCount?: number;
  className?: string;
};

const DOT_KEYS = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j', 'k', 'l'] as const;

export const WeightedDots = ({ value, dotCount = 5, className }: Props) => {
  const filled = Math.round(Math.max(0, Math.min(1, value)) * dotCount);
  const keys = DOT_KEYS.slice(0, dotCount);

  return (
    <div className={cn('inline-flex items-center gap-1', className)}>
      {keys.map((id, idx) => (
        <span
          key={id}
          className={cn(
            'block h-2 w-2 rounded-full transition-colors duration-150',
            idx < filled ? 'bg-accent' : 'bg-border-strong',
          )}
        />
      ))}
    </div>
  );
};
