import { forwardRef } from 'react';
import { cn } from '@/shared/utils/cn';

type Props = React.InputHTMLAttributes<HTMLInputElement> & {
  error?: boolean;
  big?: boolean;
};

export const AmountInput = forwardRef<HTMLInputElement, Props>(
  ({ error, big, className, ...props }, ref) => (
    <div className="relative">
      <input
        ref={ref}
        type="number"
        step="0.01"
        min="0.01"
        inputMode="decimal"
        placeholder="0"
        className={cn(
          'w-full rounded-[var(--radius-md)] border bg-surface px-4 py-3 pr-9 font-semibold text-2xl text-text-primary tabular-nums outline-none transition-colors focus-visible:border-accent focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2',
          error ? 'border-danger' : big ? 'border-warning' : 'border-border',
          className,
        )}
        {...props}
      />
      <span className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-[var(--color-icon-muted)]">
        ₴
      </span>
    </div>
  ),
);

AmountInput.displayName = 'AmountInput';
