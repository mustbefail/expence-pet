import { cn } from '@/shared/utils/cn';
import { Spinner } from './spinner';

type Variant = 'primary' | 'secondary' | 'danger' | 'ghost' | 'icon';
type Size = 'sm' | 'md' | 'lg';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  loading?: boolean;
}

const variantMap: Record<Variant, string> = {
  primary:
    'bg-[var(--color-accent)] text-white shadow-[0_1px_2px_rgba(14,14,17,.08),0_4px_12px_-3px_rgba(107,91,255,.4)] hover:bg-[var(--color-accent-hover)]',
  secondary:
    'bg-[var(--color-surface)] text-[var(--color-text-primary)] shadow-[inset_0_0_0_1px_var(--color-border-strong)] hover:bg-[var(--color-surface-sunken)]',
  danger: 'bg-[var(--color-danger-btn)] text-white hover:opacity-90',
  ghost:
    'text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-sunken)] hover:text-[var(--color-text-primary)]',
  icon: 'text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-sunken)] hover:text-[var(--color-text-primary)]',
};

const sizeMap: Record<Size, string> = {
  sm: 'h-8 px-3 text-[13px]',
  md: 'h-10 px-4 text-sm',
  lg: 'h-12 px-[22px] text-[15px]',
};

const iconSizeMap: Record<Size, string> = {
  sm: 'size-8',
  md: 'size-9',
  lg: 'size-10',
};

export function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled,
  className,
  children,
  ...props
}: ButtonProps) {
  const isIcon = variant === 'icon';
  return (
    <button
      {...props}
      disabled={disabled || loading}
      className={cn(
        'inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-[var(--radius-md)] font-semibold tracking-[-0.005em] transition-[background,transform,box-shadow] duration-[120ms] active:translate-y-px',
        'disabled:cursor-not-allowed disabled:opacity-50',
        isIcon ? iconSizeMap[size] : sizeMap[size],
        variantMap[variant],
        className,
      )}
    >
      {loading && <Spinner size="sm" />}
      {children}
    </button>
  );
}
