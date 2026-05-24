import type { ReactNode } from 'react';
import { cn } from '@/shared/utils/cn';

export type BadgeVariant = 'neutral' | 'accent' | 'success' | 'warning' | 'danger' | 'streak';

export type Props = { variant?: BadgeVariant; className?: string; children: ReactNode };

const VARIANT_CLASSES: Record<BadgeVariant, string> = {
  neutral: 'bg-surface-sunken text-text-secondary',
  accent: 'bg-accent-soft text-accent-fg',
  success: 'bg-success-soft text-success',
  warning: 'bg-warning-soft text-warning',
  danger: 'bg-danger-soft text-danger',
  streak: 'bg-streak-soft text-streak',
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
