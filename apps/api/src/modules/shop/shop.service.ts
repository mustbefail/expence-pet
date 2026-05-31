import type { ShopItem } from '@expense-pet/shared';
import { NotFoundError } from '@/shared/errors';
import type { ShopRepository } from './shop.repository';

const toShopItem = (row: {
  id: string;
  type: string;
  rarity: string;
  name: string;
  description: string;
  pricePoints: number;
  assetValue: string | null;
}): ShopItem => ({
  id: row.id,
  type: row.type as ShopItem['type'],
  rarity: row.rarity as ShopItem['rarity'],
  name: row.name,
  description: row.description,
  pricePoints: row.pricePoints,
  assetValue: row.assetValue,
  previewOutfit: (row.type === 'SKIN' ? row.assetValue : null) as ShopItem['previewOutfit'],
});

export class ShopService {
  constructor(private repository: ShopRepository) {}

  async catalog() {
    const rows = await this.repository.listCatalog();
    const items = rows.map(toShopItem);
    return { items };
  }

  async item(id: string) {
    const row = await this.repository.findItem(id);
    if (!row) throw new NotFoundError('Shop item not found');
    return toShopItem(row);
  }

  async inventory(userId: string) {
    const rows = await this.repository.listInventory(userId);
    const items = rows.map((row) => ({
      itemId: row.itemId,
      ownedAt: row.ownedAt.toISOString(),
      equipped: row.equipped,
    }));
    return { items };
  }
}
