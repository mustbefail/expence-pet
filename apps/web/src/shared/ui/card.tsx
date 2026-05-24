import { cn } from '@/shared/utils/cn';

type Variant = 'flat' | 'elevated' | 'clickable';
type Padding = 'sm' | 'md' | 'lg';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: Variant;
  padding?: Padding;
}

const variantMap: Record<Variant, string> = {
  flat: 'bg-[var(--color-surface)] border border-[var(--color-border)]',
  elevated:
    'bg-[var(--color-surface)] shadow-[var(--shadow-1)] border border-[var(--color-border)]',
  clickable:
    'bg-[var(--color-surface)] border border-[var(--color-border)] shadow-[var(--shadow-1)] cursor-pointer transition-shadow duration-[120ms] hover:shadow-[var(--shadow-2)] active:translate-y-px',
};

const paddingMap: Record<Padding, string> = {
  sm: 'p-3',
  md: 'p-[22px_24px]',
  lg: 'p-[28px_30px]',
};

export function Card({
  variant = 'elevated',
  padding = 'md',
  className,
  children,
  ...props
}: CardProps) {
  return (
    <div
      {...props}
      className={cn(
        'rounded-[var(--radius-lg)]',
        variantMap[variant],
        paddingMap[padding],
        className,
      )}
    >
      {children}
    </div>
  );
}
