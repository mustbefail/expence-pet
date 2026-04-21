import { clsx } from 'clsx';
import { forwardRef } from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  error?: boolean;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ error, className, ...props }, ref) => (
    <input
      ref={ref}
      className={clsx(
        'w-full rounded-md border px-3 py-2 text-ink-1 text-sm placeholder:text-ink-3',
        'focus:border-transparent focus:outline-none focus:ring-2 focus:ring-accent',
        'disabled:cursor-not-allowed disabled:opacity-50',
        error ? 'border-danger' : 'border-border',
        className,
      )}
      {...props}
    />
  ),
);

Input.displayName = 'Input';
