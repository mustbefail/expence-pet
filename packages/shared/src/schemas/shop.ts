import { z } from 'zod';
import { agentOutfitOptions } from './user';

export const shopItemTypeOptions = ['SKIN', 'BACKGROUND', 'SOUND'] as const;
export const rarityOptions = ['COMMON', 'RARE', 'EPIC', 'LEGENDARY'] as const;

export const shopItemSchema = z.object({
  id: z.string(),
  type: z.enum(shopItemTypeOptions),
  rarity: z.enum(rarityOptions),
  name: z.string().max(100),
  description: z.string().max(280),
  pricePoints: z.number().int().nonnegative(),
  previewOutfit: z.enum(agentOutfitOptions).nullable(),
  assetValue: z.string().nullable(),
});

export const shopCatalogResponse = z.object({
  items: z.array(shopItemSchema),
});

export const inventoryItemSchema = z.object({
  itemId: z.string(),
  ownedAt: z.string(),
  equipped: z.boolean(),
});

export const inventoryResponse = z.object({
  items: z.array(inventoryItemSchema),
});

export const buyItemSchema = z.object({
  itemId: z.string().min(1),
});

export const buyItemResponse = z.object({
  item: inventoryItemSchema,
  newBalance: z.number().int().nonnegative(),
});

export const equipItemSchema = z.object({
  itemId: z.string().min(1),
  equip: z.boolean(),
});

export const equipItemResponse = z.object({
  items: z.array(inventoryItemSchema),
});

export type ShopItem = z.infer<typeof shopItemSchema>;
export type ShopCatalogResponse = z.infer<typeof shopCatalogResponse>;
export type InventoryItem = z.infer<typeof inventoryItemSchema>;
export type InventoryResponse = z.infer<typeof inventoryResponse>;
export type BuyItemInput = z.infer<typeof buyItemSchema>;
export type BuyItemResponse = z.infer<typeof buyItemResponse>;
export type EquipItemInput = z.infer<typeof equipItemSchema>;
export type EquipItemResponse = z.infer<typeof equipItemResponse>;
