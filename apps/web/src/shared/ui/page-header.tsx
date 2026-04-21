import { clsx } from 'clsx';
import { ChevronLeft } from 'lucide-react';

interface PageHeaderProps {
  title: string;
  back?: () => void;
  actions?: React.ReactNode;
  className?: string;
}

export function PageHeader({ title, back, actions, className }: PageHeaderProps) {
  return (
    <div className={clsx('flex items-center justify-between gap-4 pb-6', className)}>
      <div className="flex items-center gap-2">
        {back && (
          <button
            type="button"
            onClick={back}
            className="rounded-md p-1 text-ink-3 transition-colors hover:bg-bg hover:text-ink-2"
            aria-label="Go back"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
        )}
        <h1 className="font-semibold text-2xl text-ink-1">{title}</h1>
      </div>
      {actions && <div className="flex items-center gap-2">{actions}</div>}
    </div>
  );
}
