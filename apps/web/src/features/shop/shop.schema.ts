import { z } from 'zod';

export const shopItemTypeOptions = ['SKIN', 'BACKGROUND', 'SOUND'] as const;
export const rarityOptions = ['COMMON', 'RARE', 'EPIC', 'LEGENDARY'] as const;

export const shopItemSchema = z.object({
  id: z.uuid(),
  type: z.enum(shopItemTypeOptions),
  rarity: z.enum(rarityOptions),
  name: z.string().max(100),
  description: z.string().max(280),
  pricePoints: z.number().int().nonnegative(),
  previewOutfit: z
    .enum(['default', 'casual', 'formal', 'sporty', 'futuristic', 'vintage'])
    .nullable(),
});

export const shopCatalogResponse = z.object({
  items: z.array(shopItemSchema),
});

export const inventoryItemSchema = z.object({
  itemId: z.uuid(),
  ownedAt: z.string(),
  equipped: z.boolean(),
});

export const inventoryResponse = z.object({
  items: z.array(inventoryItemSchema),
});

export type ShopItem = z.infer<typeof shopItemSchema>;
export type ShopItemType = z.infer<typeof shopItemSchema>['type'];
export type Rarity = z.infer<typeof shopItemSchema>['rarity'];
export type ShopCatalogResponse = z.infer<typeof shopCatalogResponse>;
export type InventoryItem = z.infer<typeof inventoryItemSchema>;
export type InventoryResponse = z.infer<typeof inventoryResponse>;
