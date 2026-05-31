import { useQuery } from '@tanstack/react-query';
import { DEMO_POINTS, mockLatency } from './shop.constants';
import { SHOP_FIXTURES } from './shop.fixtures';
import type { ShopCatalogResponse, ShopItem } from './shop.schema';

export const shopKeys = {
  all: ['shop'] as const,
  catalog: () => ['shop', 'catalog'] as const,
  item: (id: string) => ['shop', 'catalog', id] as const,
};

export function useShopItems() {
  return useQuery({
    queryKey: shopKeys.catalog(),
    queryFn: async (): Promise<ShopCatalogResponse> => {
      // Stage 5: replace with http.get<ShopCatalogResponse>('/shop/items')
      await mockLatency();
      return { items: SHOP_FIXTURES };
    },
  });
}

export function useShopItem(id: string) {
  return useQuery({
    queryKey: shopKeys.item(id),
    queryFn: async (): Promise<ShopItem | null> => {
      await mockLatency();
      return SHOP_FIXTURES.find((item) => item.id === id) ?? null;
    },
  });
}

export function useShopPoints(): number {
  return DEMO_POINTS;
}

export function useBuyItem() {
  return {
    mutate: (_id: string) => undefined,
    isPending: false,
  };
}
