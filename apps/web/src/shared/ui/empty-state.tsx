import type { LucideIcon } from 'lucide-react';
import { cn } from '@/shared/utils/cn';
import { Button } from './button';

interface EmptyStateProps {
  icon?: LucideIcon;
  illustration?: React.ReactNode;
  title: string;
  description?: string;
  action?: { label: string; onClick: () => void };
  className?: string;
}

export function EmptyState({
  icon: Icon,
  illustration,
  title,
  description,
  action,
  className,
}: EmptyStateProps) {
  return (
    <div className={cn('flex flex-col items-center gap-3 py-12 text-center', className)}>
      {illustration ??
        (Icon && (
          <div className="flex size-14 items-center justify-center rounded-[var(--radius-lg)] bg-[var(--color-surface-sunken)]">
            <Icon className="size-7 text-[var(--color-text-muted)]" />
          </div>
        ))}
      <div className="max-w-xs">
        <p className="font-semibold text-[var(--color-text-primary)]">{title}</p>
        {description && (
          <p className="mt-1 text-[var(--color-text-secondary)] text-sm">{description}</p>
        )}
      </div>
      {action && (
        <Button variant="secondary" size="sm" onClick={action.onClick}>
          {action.label}
        </Button>
      )}
    </div>
  );
}
