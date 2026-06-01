import type { ReactNode } from 'react';
import { cn } from '@/shared/utils/cn';

export type BadgeVariant = 'neutral' | 'accent' | 'success' | 'warning' | 'danger' | 'streak';

export type Props = { variant?: BadgeVariant; className?: string; children: ReactNode };

const VARIANT_CLASSES: Record<BadgeVariant, string> = {
  neutral: 'bg-surface-sunken text-text-secondary',
  accent: 'bg-accent-soft text-accent-fg',
  success: 'bg-success-soft text-[var(--color-success-badge-fg)]',
  warning: 'bg-warning-soft text-[var(--color-warning-badge-fg)]',
  danger: 'bg-danger-soft text-[var(--color-danger-badge-fg)]',
  streak: 'bg-streak-soft text-[var(--color-streak-badge-fg)]',
};

export const Badge = ({ variant = 'neutral', className, children }: Props) => (
  <span
    className={cn(
      'inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-medium text-xs',
      VARIANT_CLASSES[variant],
      className,
    )}
  >
    {children}
  </span>
);
