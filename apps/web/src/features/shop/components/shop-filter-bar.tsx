'use client';

import { cn } from '@/shared/utils/cn';
import {
  RARITY_FILTER_OPTIONS,
  type RarityFilter,
  SHOP_TYPE_FILTER_OPTIONS,
  type ShopTypeFilter,
} from '../shop.constants';

type Props = {
  type: ShopTypeFilter;
  rarity: RarityFilter;
  onTypeChange: (type: ShopTypeFilter) => void;
  onRarityChange: (rarity: RarityFilter) => void;
};

export function ShopFilterBar({ type, rarity, onTypeChange, onRarityChange }: Props) {
  return (
    <div className="flex flex-wrap gap-3">
      <div
        role="tablist"
        aria-label="Тип предмету"
        className="inline-flex gap-1 rounded-[var(--radius-md)] bg-surface-sunken p-1"
      >
        {SHOP_TYPE_FILTER_OPTIONS.map((opt) => (
          <button
            key={opt.key}
            type="button"
            role="tab"
            aria-selected={type === opt.key}
            onClick={() => onTypeChange(opt.key)}
            className={cn(
              'rounded-[var(--radius-sm)] px-4 py-1.5 font-medium text-sm transition-colors duration-[120ms]',
              type === opt.key
                ? 'bg-surface text-text-primary shadow-1'
                : 'text-text-secondary hover:text-text-primary',
            )}
          >
            {opt.label}
          </button>
        ))}
      </div>

      <div
        role="tablist"
        aria-label="Рідкісність"
        className="inline-flex gap-1 rounded-[var(--radius-md)] bg-surface-sunken p-1"
      >
        {RARITY_FILTER_OPTIONS.map((opt) => (
          <button
            key={opt.key}
            type="button"
            role="tab"
            aria-selected={rarity === opt.key}
            onClick={() => onRarityChange(opt.key)}
            className={cn(
              'rounded-[var(--radius-sm)] px-3 py-1.5 font-medium text-sm transition-colors duration-[120ms]',
              rarity === opt.key
                ? 'bg-surface text-text-primary shadow-1'
                : 'text-text-secondary hover:text-text-primary',
            )}
          >
            {opt.label}
          </button>
        ))}
      </div>
    </div>
  );
}
