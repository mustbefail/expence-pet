import type { ShopItem } from '@expense-pet/shared';
import { ForbiddenError, NotFoundError } from '@/shared/errors';
import { BG_BASELINE, SKIN_BASELINE, SOUND_BASELINE } from './shop.constants';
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

const toInventoryItem = (row: { itemId: string; ownedAt: Date; equipped: boolean }) => ({
  itemId: row.itemId,
  ownedAt: row.ownedAt.toISOString(),
  equipped: row.equipped,
});

const TYPE_BASELINE: Record<string, string | null> = {
  SKIN: SKIN_BASELINE,
  BACKGROUND: BG_BASELINE,
  SOUND: SOUND_BASELINE,
};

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
    const items = rows.map(toInventoryItem);
    return { items };
  }

  async buy(userId: string, itemId: string) {
    const row = await this.repository.findItem(itemId);
    if (!row) throw new NotFoundError('Shop item not found');
    const result = await this.repository.buyAtomic(userId, {
      id: row.id,
      pricePoints: row.pricePoints,
    });
    return {
      item: toInventoryItem(result.item),
      newBalance: result.newBalance,
    };
  }

  async equip(userId: string, itemId: string, equip: boolean) {
    const row = await this.repository.findItem(itemId);
    if (!row) throw new NotFoundError('Shop item not found');
    const rows = await this.repository.equipAtomic(
      userId,
      { id: row.id, type: row.type, assetValue: row.assetValue },
      equip,
    );
    return { items: rows.map(toInventoryItem) };
  }

  async equipByAssetValue(userId: string, type: string, value: string | null) {
    const baseline = TYPE_BASELINE[type] ?? null;
    if (value === baseline) {
      const equipped = await this.repository.findEquippedByType(userId, type);
      if (equipped) {
        const row = await this.repository.findItem(equipped.itemId);
        if (row) {
          await this.repository.equipAtomic(
            userId,
            { id: row.id, type: row.type, assetValue: row.assetValue },
            false,
          );
        }
      } else {
        await this.repository.unequipUser(userId, type);
      }
      return;
    }
    const owned = await this.repository.findItemOwnedByAssetValue(userId, type, value as string);
    if (!owned) throw new ForbiddenError('You do not own this cosmetic');
    const row = await this.repository.findItem(owned.itemId);
    if (!row) throw new NotFoundError('Shop item not found');
    await this.repository.equipAtomic(
      userId,
      { id: row.id, type: row.type, assetValue: row.assetValue },
      true,
    );
  }
}
