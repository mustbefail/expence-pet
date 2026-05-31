import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { InventoryItem, ShopItem, ShopItemType } from '@/features/shop';
import { shopKeys } from '@/features/shop/api';
import { mockLatency } from './inventory.constants';
import { INVENTORY_FIXTURES } from './inventory.fixtures';

export const inventoryKeys = {
  all: ['inventory'] as const,
  list: () => ['inventory', 'list'] as const,
};

export function useInventory() {
  return useQuery({
    queryKey: inventoryKeys.list(),
    queryFn: async (): Promise<InventoryItem[]> => {
      // Stage 5: replace with http.get<InventoryResponse>('/shop/inventory')
      await mockLatency();
      return INVENTORY_FIXTURES;
    },
  });
}

type EquipArgs = { itemId: string; type: ShopItemType; equip: boolean };

export function useEquipItem() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (_args: EquipArgs): Promise<void> => {
      await Promise.resolve();
    },
    onMutate: ({ itemId, type, equip }: EquipArgs) => {
      const catalog = queryClient.getQueryData<{ items: ShopItem[] }>(shopKeys.catalog());
      const typeMap: Record<string, ShopItemType> = {};
      if (catalog) {
        for (const shopItem of catalog.items) {
          typeMap[shopItem.id] = shopItem.type;
        }
      }

      queryClient.setQueryData<InventoryItem[]>(inventoryKeys.list(), (prev) => {
        if (!prev) return prev;
        return prev.map((item) => {
          if (!equip) {
            return item.itemId === itemId ? { ...item, equipped: false } : item;
          }
          const isSameType = typeMap[item.itemId] === type;
          if (isSameType) {
            return { ...item, equipped: item.itemId === itemId };
          }
          return item;
        });
      });
    },
  });
}
