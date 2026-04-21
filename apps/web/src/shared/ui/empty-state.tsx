import { clsx } from 'clsx';
import type { LucideIcon } from 'lucide-react';
import { Button } from './button';

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description?: string;
  action?: { label: string; onClick: () => void };
  className?: string;
}

export function EmptyState({ icon: Icon, title, description, action, className }: EmptyStateProps) {
  return (
    <div className={clsx('flex flex-col items-center gap-3 py-12 text-center', className)}>
      <Icon className="h-10 w-10 text-ink-3" />
      <div>
        <p className="font-medium text-ink-2">{title}</p>
        {description && <p className="mt-1 text-ink-3 text-sm">{description}</p>}
      </div>
      {action && (
        <Button variant="secondary" onClick={action.onClick}>
          {action.label}
        </Button>
      )}
    </div>
  );
}
