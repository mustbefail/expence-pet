import { forwardRef } from 'react';
import { cn } from '@/shared/utils/cn';

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  error?: boolean;
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  ({ error, className, ...props }, ref) => (
    <select
      ref={ref}
      aria-invalid={error || undefined}
      className={cn(
        'h-10 w-full rounded-[var(--radius-md)] border bg-[var(--color-surface)] px-[14px] text-[var(--color-text-primary)] text-sm',
        'outline-none transition-[border-color,box-shadow] duration-[120ms]',
        'focus-visible:border-[var(--color-accent)] focus-visible:shadow-[0_0_0_3px_var(--color-accent-soft)]',
        'disabled:cursor-not-allowed disabled:opacity-50',
        error ? 'border-[var(--color-danger)]' : 'border-[var(--color-border-strong)]',
        className,
      )}
      {...props}
    />
  ),
);

Select.displayName = 'Select';
