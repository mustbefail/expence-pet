import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useUser } from '@/features/user/api';
import { http } from '@/shared/api/http-client';
import type { ShopCatalogResponse, ShopItem } from './shop.schema';

export const shopKeys = {
  all: ['shop'] as const,
  catalog: () => ['shop', 'catalog'] as const,
  item: (id: string) => ['shop', 'catalog', id] as const,
};

type RawShopItem = Omit<ShopItem, 'previewOutfit'> & { previewOutfit: string | null };

function mapItem(raw: RawShopItem): ShopItem {
  return {
    ...raw,
    previewOutfit: raw.previewOutfit
      ? (raw.previewOutfit.toLowerCase() as ShopItem['previewOutfit'])
      : null,
  };
}

export function useShopItems() {
  return useQuery({
    queryKey: shopKeys.catalog(),
    queryFn: () =>
      http
        .get<{ items: RawShopItem[] }>('/shop/items')
        .then((r) => ({ items: r.items.map(mapItem) }) as ShopCatalogResponse),
  });
}

export function useShopItem(id: string) {
  return useQuery({
    queryKey: shopKeys.item(id),
    queryFn: () =>
      http.get<{ item: RawShopItem }>(`/shop/items/${id}`).then((r) => mapItem(r.item)),
  });
}

export function useShopPoints(): number {
  const { data } = useUser();
  return data?.points ?? 0;
}

export function useBuyItem() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (itemId: string) =>
      http.post<{ item: unknown; newBalance: number }>('/shop/buy', { itemId }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: shopKeys.catalog() });
      queryClient.invalidateQueries({ queryKey: ['inventory', 'list'] });
      queryClient.invalidateQueries({ queryKey: ['user', 'me'] });
    },
  });
}
