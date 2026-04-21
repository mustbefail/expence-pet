import { clsx } from 'clsx';

interface SpinnerProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

const sizeMap = {
  sm: 'h-4 w-4 border-2',
  md: 'h-6 w-6 border-2',
  lg: 'h-8 w-8 border-4',
};

export function Spinner({ className, size = 'md' }: SpinnerProps) {
  return (
    <output aria-label="Loading" className={clsx('block', className)}>
      <span
        className={clsx(
          'block animate-spin rounded-full border-border border-t-accent',
          sizeMap[size],
        )}
      />
    </output>
  );
}
