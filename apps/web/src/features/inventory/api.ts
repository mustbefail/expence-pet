import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { InventoryItem, ShopItemType } from '@/features/shop';
import { http } from '@/shared/api/http-client';

export const inventoryKeys = {
  all: ['inventory'] as const,
  list: () => ['inventory', 'list'] as const,
};

export function useInventory() {
  return useQuery({
    queryKey: inventoryKeys.list(),
    queryFn: () => http.get<{ items: InventoryItem[] }>('/shop/inventory').then((r) => r.items),
  });
}

type EquipArgs = { itemId: string; type: ShopItemType; equip: boolean };

export function useEquipItem() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ itemId, equip }: EquipArgs) =>
      http.patch<{ items: InventoryItem[] }>('/shop/equip', { itemId, equip }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: inventoryKeys.list() });
      queryClient.invalidateQueries({ queryKey: ['user', 'me'] });
      queryClient.invalidateQueries({ queryKey: ['agent', 'me'] });
    },
  });
}
