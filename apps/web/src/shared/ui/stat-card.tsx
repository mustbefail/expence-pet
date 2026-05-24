import type { ReactNode } from 'react';
import { cn } from '@/shared/utils/cn';
import { IconArrowDown, IconArrowUp } from './icons';

export type Props = {
  value: ReactNode;
  label: string;
  delta?: { value: number; direction: 'up' | 'down' };
  className?: string;
};

export const StatCard = ({ value, label, delta, className }: Props) => (
  <div className={cn('rounded-lg border border-border bg-surface p-4 shadow-1', className)}>
    <div className="font-semibold text-2xl text-text-primary tabular-nums">{value}</div>
    <div className="mt-1 text-sm text-text-secondary">{label}</div>
    {delta && (
      <div
        className={cn(
          'mt-2 inline-flex items-center gap-0.5 font-medium text-xs',
          delta.direction === 'up' ? 'text-success' : 'text-danger',
        )}
      >
        {delta.direction === 'up' ? <IconArrowUp size={12} /> : <IconArrowDown size={12} />}
        {Math.abs(delta.value)}%
      </div>
    )}
  </div>
);
