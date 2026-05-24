import { cn } from '@/shared/utils/cn';

type State = 'ok' | 'warning' | 'danger';

interface ProgressBarProps {
  value: number;
  max: number;
  state?: State;
  big?: boolean;
  className?: string;
}

const stateColorMap: Record<State, string> = {
  ok: 'bg-[var(--color-success)]',
  warning: 'bg-[var(--color-warning)]',
  danger: 'bg-[var(--color-danger)]',
};

function deriveState(pct: number): State {
  if (pct >= 100) return 'danger';
  if (pct >= 80) return 'warning';
  return 'ok';
}

export function ProgressBar({ value, max, state, big = false, className }: ProgressBarProps) {
  const pct = max > 0 ? (value / max) * 100 : 0;
  const clampedPct = Math.min(pct, 100);
  const resolvedState = state ?? deriveState(pct);

  return (
    <div
      className={cn(
        'w-full overflow-hidden rounded-[var(--radius-full)] bg-[var(--color-surface-sunken)]',
        big ? 'h-3' : 'h-2',
        className,
      )}
    >
      <div
        className={cn(
          'cubic-bezier(0.4,0,0.2,1) h-full rounded-[var(--radius-full)] transition-[width] duration-[600ms]',
          stateColorMap[resolvedState],
        )}
        style={{ width: `${clampedPct}%` }}
        role="progressbar"
        aria-valuenow={value}
        aria-valuemin={0}
        aria-valuemax={max}
      />
    </div>
  );
}
