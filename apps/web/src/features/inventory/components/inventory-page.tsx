'use client';

import { useState } from 'react';
import type { ShopItem, ShopItemType } from '@/features/shop';
import { useShopItems } from '@/features/shop/api';
import { EmptyState, PageHeader, Spinner } from '@/shared/ui';
import { useInventory } from '../api';
import { filterByType, type InventoryTypeFilter } from '../inventory.constants';
import { InventoryItemCard } from './inventory-item-card';
import { InventoryTabs } from './inventory-tabs';

export function InventoryPage() {
  const {
    data: inventoryItems,
    isPending: inventoryPending,
    isError: inventoryError,
  } = useInventory();
  const { data: shopData, isPending: shopPending, isError: shopError } = useShopItems();
  const [typeFilter, setTypeFilter] = useState<InventoryTypeFilter>('ALL');

  const isPending = inventoryPending || shopPending;
  const isError = inventoryError || shopError;

  const shopMap: Record<string, ShopItem> = {};
  if (shopData) {
    for (const item of shopData.items) {
      shopMap[item.id] = item;
    }
  }

  const typeMap: Record<string, ShopItemType> = {};
  for (const [id, shopItem] of Object.entries(shopMap)) {
    typeMap[id] = shopItem.type;
  }

  const owned = (inventoryItems ?? []).filter((inv) => shopMap[inv.itemId] !== undefined);
  const filtered = filterByType(owned, typeFilter, typeMap);

  return (
    <div className="space-y-6">
      <PageHeader title="Інвентар" />

      {isPending && (
        <div className="flex justify-center py-12">
          <Spinner size="md" />
        </div>
      )}

      {isError && (
        <EmptyState
          title="Не вдалося завантажити інвентар"
          description="Спробуй оновити сторінку."
        />
      )}

      {!isPending && !isError && (
        <>
          <InventoryTabs active={typeFilter} onChange={setTypeFilter} />

          {filtered.length === 0 && owned.length === 0 && (
            <EmptyState
              title="Інвентар порожній"
              description="Придбай предмети в магазині, щоб вони з'явились тут."
              action={{
                label: 'Перейти до магазину',
                onClick: () => {
                  window.location.href = '/shop';
                },
              }}
            />
          )}

          {filtered.length === 0 && owned.length > 0 && (
            <EmptyState
              title="Нічого не знайдено"
              description="У тебе немає предметів цього типу."
              action={{ label: 'Показати всі', onClick: () => setTypeFilter('ALL') }}
            />
          )}

          {filtered.length > 0 && (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {filtered.map((inv) => (
                <InventoryItemCard
                  key={inv.itemId}
                  inventory={inv}
                  shopItem={shopMap[inv.itemId]}
                />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
