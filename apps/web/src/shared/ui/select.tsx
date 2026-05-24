import { forwardRef } from 'react';
import { cn } from '@/shared/utils/cn';

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  error?: boolean;
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  ({ error, className, ...props }, ref) => (
    <select
      ref={ref}
      className={cn(
        'h-10 w-full rounded-[var(--radius-md)] border bg-[var(--color-surface)] px-[14px] text-[var(--color-text-primary)] text-sm',
        'transition-[border-color,box-shadow] duration-[120ms]',
        'focus:border-[var(--color-accent)] focus:shadow-[0_0_0_3px_var(--color-accent-soft)] focus:outline-none',
        'disabled:cursor-not-allowed disabled:opacity-50',
        error ? 'border-[var(--color-danger)]' : 'border-[var(--color-border-strong)]',
        className,
      )}
      {...props}
    />
  ),
);

Select.displayName = 'Select';
