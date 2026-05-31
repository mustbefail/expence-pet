'use client';

import { cn } from '@/shared/utils/cn';
import { INVENTORY_TYPE_FILTER_OPTIONS, type InventoryTypeFilter } from '../inventory.constants';

type Props = {
  active: InventoryTypeFilter;
  onChange: (type: InventoryTypeFilter) => void;
};

export function InventoryTabs({ active, onChange }: Props) {
  return (
    <div
      role="tablist"
      aria-label="Тип предмету"
      className="inline-flex gap-1 rounded-[var(--radius-md)] bg-surface-sunken p-1"
    >
      {INVENTORY_TYPE_FILTER_OPTIONS.map((opt) => (
        <button
          key={opt.key}
          type="button"
          role="tab"
          aria-selected={active === opt.key}
          onClick={() => onChange(opt.key)}
          className={cn(
            'rounded-[var(--radius-sm)] px-4 py-1.5 font-medium text-sm transition-colors duration-[120ms]',
            active === opt.key
              ? 'bg-surface text-text-primary shadow-1'
              : 'text-text-secondary hover:text-text-primary',
          )}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}
