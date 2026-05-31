'use client';

import { cn } from '@/shared/utils/cn';
import { REFLECTIONS_TABS, type ReflectionsTabKey } from '../reflections.constants';

type Props = {
  active: ReflectionsTabKey;
  onChange: (tab: ReflectionsTabKey) => void;
};

export function ReflectionTabs({ active, onChange }: Props) {
  return (
    <div
      role="tablist"
      className="inline-flex gap-1 rounded-[var(--radius-md)] bg-surface-sunken p-1"
    >
      {REFLECTIONS_TABS.map((tab) => (
        <button
          key={tab.key}
          type="button"
          role="tab"
          aria-selected={active === tab.key}
          onClick={() => onChange(tab.key)}
          className={cn(
            'rounded-[var(--radius-sm)] px-4 py-1.5 font-medium text-sm transition-colors duration-[120ms]',
            active === tab.key
              ? 'bg-surface text-text-primary shadow-1'
              : 'text-text-secondary hover:text-text-primary',
          )}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}
