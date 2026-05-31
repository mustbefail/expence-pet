import type { InventoryItem, ShopItemType } from '@/features/shop';

export type InventoryTypeFilter = ShopItemType | 'ALL';

export const INVENTORY_TYPE_FILTER_OPTIONS: { key: InventoryTypeFilter; label: string }[] = [
  { key: 'ALL', label: 'Всі' },
  { key: 'SKIN', label: 'Скіни' },
  { key: 'BACKGROUND', label: 'Фони' },
  { key: 'SOUND', label: 'Звуки' },
];

export const MOCK_LATENCY_MS = 250;

export function mockLatency(): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, MOCK_LATENCY_MS));
}

export function filterByType(
  items: InventoryItem[],
  type: InventoryTypeFilter,
  typeMap: Record<string, ShopItemType>,
): InventoryItem[] {
  if (type === 'ALL') return items;
  return items.filter((item) => typeMap[item.itemId] === type);
}
