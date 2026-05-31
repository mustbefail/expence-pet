'use client';

import { useState } from 'react';
import { EmptyState, PageHeader, Spinner } from '@/shared/ui';
import { useShopItems, useShopPoints } from '../api';
import {
  DEMO_POINTS,
  filterShopItems,
  type RarityFilter,
  type ShopTypeFilter,
} from '../shop.constants';
import { ShopFilterBar } from './shop-filter-bar';
import { ShopItemCard } from './shop-item-card';

export function ShopPage() {
  const { data, isPending, isError } = useShopItems();
  const balance = useShopPoints();
  const [typeFilter, setTypeFilter] = useState<ShopTypeFilter>('ALL');
  const [rarityFilter, setRarityFilter] = useState<RarityFilter>('ALL');

  const items = data?.items ?? [];
  const filtered = filterShopItems(items, { type: typeFilter, rarity: rarityFilter });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <PageHeader title="Магазин" />
        <div className="text-right">
          <p className="text-text-muted text-xs">Баланс</p>
          <p className="font-semibold text-lg text-text-primary tabular-nums">
            {balance !== undefined ? `${balance.toLocaleString('uk-UA')} очок` : '—'}
          </p>
        </div>
      </div>

      <ShopFilterBar
        type={typeFilter}
        rarity={rarityFilter}
        onTypeChange={setTypeFilter}
        onRarityChange={setRarityFilter}
      />

      {isPending && (
        <div className="flex justify-center py-12">
          <Spinner size="md" />
        </div>
      )}

      {isError && (
        <EmptyState
          title="Не вдалося завантажити магазин"
          description="Спробуй оновити сторінку."
        />
      )}

      {!isPending && !isError && filtered.length === 0 && (
        <EmptyState
          title="Нічого не знайдено"
          description="Спробуй змінити фільтри."
          action={{
            label: 'Скинути фільтри',
            onClick: () => {
              setTypeFilter('ALL');
              setRarityFilter('ALL');
            },
          }}
        />
      )}

      {!isPending && !isError && filtered.length > 0 && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {filtered.map((item) => (
            <ShopItemCard
              key={item.id}
              item={item}
              owned={false}
              affordable={item.pricePoints <= DEMO_POINTS}
            />
          ))}
        </div>
      )}
    </div>
  );
}
