import type { ReactNode } from 'react';

type Props = {
  label: string;
  description?: string;
  children?: ReactNode;
};

export function SettingsRow({ label, description, children }: Props) {
  return (
    <div className="flex items-center justify-between gap-4 py-3">
      <div className="min-w-0">
        <p className="font-medium text-sm text-text-primary">{label}</p>
        {description && <p className="text-text-muted text-xs">{description}</p>}
      </div>
      {children && <div className="shrink-0">{children}</div>}
    </div>
  );
}
