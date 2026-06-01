import { forwardRef } from 'react';
import { cn } from '@/shared/utils/cn';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  error?: boolean;
  leadingIcon?: React.ReactNode;
  trailingIcon?: React.ReactNode;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ error, leadingIcon, trailingIcon, className, ...props }, ref) => {
    if (leadingIcon || trailingIcon) {
      return (
        <div className="relative flex items-center">
          {leadingIcon && (
            <span className="pointer-events-none absolute left-3 text-[var(--color-icon-muted)]">
              {leadingIcon}
            </span>
          )}
          <input
            ref={ref}
            aria-invalid={error || undefined}
            className={cn(
              'h-10 w-full rounded-[var(--radius-md)] border bg-[var(--color-surface)] text-[var(--color-text-primary)] text-sm placeholder:text-[var(--color-icon-muted)]',
              'outline-none transition-[border-color,box-shadow] duration-[120ms]',
              'focus-visible:border-[var(--color-accent)] focus-visible:shadow-[0_0_0_3px_var(--color-accent-soft)]',
              'disabled:cursor-not-allowed disabled:opacity-50',
              error ? 'border-[var(--color-danger)]' : 'border-[var(--color-border-strong)]',
              leadingIcon ? 'pl-9' : 'pl-[14px]',
              trailingIcon ? 'pr-9' : 'pr-[14px]',
              className,
            )}
            {...props}
          />
          {trailingIcon && (
            <span className="pointer-events-none absolute right-3 text-[var(--color-icon-muted)]">
              {trailingIcon}
            </span>
          )}
        </div>
      );
    }

    return (
      <input
        ref={ref}
        aria-invalid={error || undefined}
        className={cn(
          'h-10 w-full rounded-[var(--radius-md)] border bg-[var(--color-surface)] px-[14px] text-[var(--color-text-primary)] text-sm placeholder:text-[var(--color-icon-muted)]',
          'outline-none transition-[border-color,box-shadow] duration-[120ms]',
          'focus-visible:border-[var(--color-accent)] focus-visible:shadow-[0_0_0_3px_var(--color-accent-soft)]',
          'disabled:cursor-not-allowed disabled:opacity-50',
          error ? 'border-[var(--color-danger)]' : 'border-[var(--color-border-strong)]',
          className,
        )}
        {...props}
      />
    );
  },
);

Input.displayName = 'Input';
