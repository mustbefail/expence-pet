import { clsx } from 'clsx';
import { forwardRef } from 'react';

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  error?: boolean;
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  ({ error, className, ...props }, ref) => (
    <select
      ref={ref}
      className={clsx(
        'w-full rounded-md border bg-surface px-3 py-2 text-ink-1 text-sm',
        'focus:border-transparent focus:outline-none focus:ring-2 focus:ring-accent',
        'disabled:cursor-not-allowed disabled:opacity-50',
        error ? 'border-danger' : 'border-border',
        className,
      )}
      {...props}
    />
  ),
);

Select.displayName = 'Select';
