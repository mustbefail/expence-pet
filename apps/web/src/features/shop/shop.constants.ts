import type { Rarity, ShopItem, ShopItemType } from './shop.schema';

export const DEMO_POINTS = 1250;
export const MOCK_LATENCY_MS = 250;

export function mockLatency(): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, MOCK_LATENCY_MS));
}

export const RARITY_LABELS: Record<Rarity, string> = {
  COMMON: 'Звичайний',
  RARE: 'Рідкісний',
  EPIC: 'Епічний',
  LEGENDARY: 'Легендарний',
};

export const SHOP_TYPE_LABELS: Record<ShopItemType, string> = {
  SKIN: 'Скін',
  BACKGROUND: 'Фон',
  SOUND: 'Звук',
};

export const RARITY_CLASSES: Record<Rarity, string> = {
  COMMON: 'border border-[var(--color-rarity-common)] text-[var(--color-rarity-common)]',
  RARE: 'border border-[var(--color-rarity-rare)] text-[var(--color-rarity-rare)]',
  EPIC: 'border border-[var(--color-rarity-epic)] text-[var(--color-rarity-epic)]',
  LEGENDARY: 'border border-[var(--color-rarity-legendary)] text-[var(--color-rarity-legendary)]',
};

export type ShopTypeFilter = ShopItemType | 'ALL';
export type RarityFilter = Rarity | 'ALL';

export const SHOP_TYPE_FILTER_OPTIONS: { key: ShopTypeFilter; label: string }[] = [
  { key: 'ALL', label: 'Всі' },
  { key: 'SKIN', label: 'Скіни' },
  { key: 'BACKGROUND', label: 'Фони' },
  { key: 'SOUND', label: 'Звуки' },
];

export const RARITY_FILTER_OPTIONS: { key: RarityFilter; label: string }[] = [
  { key: 'ALL', label: 'Будь-яка' },
  { key: 'COMMON', label: 'Звичайний' },
  { key: 'RARE', label: 'Рідкісний' },
  { key: 'EPIC', label: 'Епічний' },
  { key: 'LEGENDARY', label: 'Легендарний' },
];

export function filterShopItems(
  items: ShopItem[],
  { type, rarity }: { type: ShopTypeFilter; rarity: RarityFilter },
): ShopItem[] {
  return items.filter((item) => {
    const typeMatch = type === 'ALL' || item.type === type;
    const rarityMatch = rarity === 'ALL' || item.rarity === rarity;
    return typeMatch && rarityMatch;
  });
}
