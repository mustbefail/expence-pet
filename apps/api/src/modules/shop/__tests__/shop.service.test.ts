import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ForbiddenError, NotFoundError } from '@/shared/errors';
import type { ShopRepository } from '../shop.repository';
import { ShopService } from '../shop.service';

const mockListCatalog = vi.fn();
const mockFindItem = vi.fn();
const mockListInventory = vi.fn();
const mockBuyAtomic = vi.fn();
const mockEquipAtomic = vi.fn();
const mockFindItemOwnedByAssetValue = vi.fn();
const mockFindEquippedByType = vi.fn();
const mockUnequipUser = vi.fn();

const mockRepository = {
  listCatalog: mockListCatalog,
  findItem: mockFindItem,
  listInventory: mockListInventory,
  buyAtomic: mockBuyAtomic,
  equipAtomic: mockEquipAtomic,
  findItemOwnedByAssetValue: mockFindItemOwnedByAssetValue,
  findEquippedByType: mockFindEquippedByType,
  unequipUser: mockUnequipUser,
} as unknown as ShopRepository;

const mockSkinItem = {
  id: 'item-1',
  type: 'SKIN',
  rarity: 'COMMON',
  name: 'Cool Skin',
  description: 'A cool skin',
  pricePoints: 100,
  assetValue: 'CASUAL',
  createdAt: new Date('2026-01-01'),
};

const mockBgItem = {
  id: 'item-2',
  type: 'BACKGROUND',
  rarity: 'RARE',
  name: 'Forest BG',
  description: 'A forest background',
  pricePoints: 200,
  assetValue: 'forest',
  createdAt: new Date('2026-01-02'),
};

const mockSoundItem = {
  id: 'item-3',
  type: 'SOUND',
  rarity: 'EPIC',
  name: 'Chime',
  description: 'A chime sound',
  pricePoints: 300,
  assetValue: 'chime',
  createdAt: new Date('2026-01-03'),
};

const ownedAt = new Date('2026-03-15T10:00:00.000Z');

describe('ShopService', () => {
  let service: ShopService;

  beforeEach(() => {
    vi.clearAllMocks();
    service = new ShopService(mockRepository);
  });

  describe('catalog', () => {
    it('returns items with previewOutfit set to assetValue for SKIN type', async () => {
      mockListCatalog.mockResolvedValue([mockSkinItem]);

      const result = await service.catalog();

      expect(result.items).toHaveLength(1);
      expect(result.items[0].previewOutfit).toBe('CASUAL');
      expect(result.items[0].assetValue).toBe('CASUAL');
    });

    it('returns items with previewOutfit null for BACKGROUND type', async () => {
      mockListCatalog.mockResolvedValue([mockBgItem]);

      const result = await service.catalog();

      expect(result.items[0].previewOutfit).toBeNull();
    });

    it('returns items with previewOutfit null for SOUND type', async () => {
      mockListCatalog.mockResolvedValue([mockSoundItem]);

      const result = await service.catalog();

      expect(result.items[0].previewOutfit).toBeNull();
    });

    it('returns { items } shape with all mapped fields', async () => {
      mockListCatalog.mockResolvedValue([mockSkinItem]);

      const result = await service.catalog();

      expect(result).toHaveProperty('items');
      expect(result.items[0]).toMatchObject({
        id: 'item-1',
        type: 'SKIN',
        rarity: 'COMMON',
        name: 'Cool Skin',
        description: 'A cool skin',
        pricePoints: 100,
        assetValue: 'CASUAL',
        previewOutfit: 'CASUAL',
      });
    });

    it('returns empty items array when catalog is empty', async () => {
      mockListCatalog.mockResolvedValue([]);

      const result = await service.catalog();

      expect(result).toEqual({ items: [] });
    });
  });

  describe('item', () => {
    it('throws NotFoundError when repository returns null', async () => {
      mockFindItem.mockResolvedValue(null);

      await expect(service.item('nonexistent-id')).rejects.toThrow(NotFoundError);
      await expect(service.item('nonexistent-id')).rejects.toThrow('Shop item not found');
    });

    it('maps previewOutfit to assetValue for SKIN type', async () => {
      mockFindItem.mockResolvedValue(mockSkinItem);

      const result = await service.item('item-1');

      expect(result.previewOutfit).toBe('CASUAL');
    });

    it('maps previewOutfit to null for BACKGROUND type', async () => {
      mockFindItem.mockResolvedValue(mockBgItem);

      const result = await service.item('item-2');

      expect(result.previewOutfit).toBeNull();
    });

    it('returns mapped item with all fields', async () => {
      mockFindItem.mockResolvedValue(mockSkinItem);

      const result = await service.item('item-1');

      expect(result).toMatchObject({
        id: 'item-1',
        type: 'SKIN',
        rarity: 'COMMON',
        name: 'Cool Skin',
        description: 'A cool skin',
        pricePoints: 100,
        assetValue: 'CASUAL',
        previewOutfit: 'CASUAL',
      });
    });
  });

  describe('inventory', () => {
    it('ISO-stringifies ownedAt and returns { items } shape', async () => {
      mockListInventory.mockResolvedValue([{ itemId: 'item-1', ownedAt, equipped: true }]);

      const result = await service.inventory('user-123');

      expect(result).toHaveProperty('items');
      expect(result.items[0].ownedAt).toBe(ownedAt.toISOString());
    });

    it('maps equipped field correctly', async () => {
      mockListInventory.mockResolvedValue([
        { itemId: 'item-1', ownedAt, equipped: false },
        { itemId: 'item-2', ownedAt, equipped: true },
      ]);

      const result = await service.inventory('user-123');

      expect(result.items[0].equipped).toBe(false);
      expect(result.items[1].equipped).toBe(true);
    });

    it('returns empty items array when inventory is empty', async () => {
      mockListInventory.mockResolvedValue([]);

      const result = await service.inventory('user-123');

      expect(result).toEqual({ items: [] });
    });

    it('delegates to repository with userId', async () => {
      mockListInventory.mockResolvedValue([]);

      await service.inventory('user-abc');

      expect(mockListInventory).toHaveBeenCalledWith('user-abc');
    });
  });

  describe('buy', () => {
    it('throws NotFoundError when item does not exist', async () => {
      mockFindItem.mockResolvedValue(null);

      await expect(service.buy('user-1', 'missing-id')).rejects.toThrow(NotFoundError);
      await expect(service.buy('user-1', 'missing-id')).rejects.toThrow('Shop item not found');
    });

    it('propagates BadRequestError (400) from repository when points insufficient', async () => {
      const { BadRequestError } = await import('@/shared/errors');
      mockFindItem.mockResolvedValue(mockSkinItem);
      mockBuyAtomic.mockRejectedValue(new BadRequestError('Insufficient points'));

      await expect(service.buy('user-1', 'item-1')).rejects.toThrow('Insufficient points');
    });

    it('propagates ConflictError (409) from repository on double-buy', async () => {
      const { ConflictError } = await import('@/shared/errors');
      mockFindItem.mockResolvedValue(mockSkinItem);
      mockBuyAtomic.mockRejectedValue(new ConflictError());

      await expect(service.buy('user-1', 'item-1')).rejects.toThrow(ConflictError);
    });

    it('returns item (with ISO ownedAt) and newBalance on success', async () => {
      mockFindItem.mockResolvedValue(mockSkinItem);
      mockBuyAtomic.mockResolvedValue({
        item: { itemId: 'item-1', ownedAt, equipped: false },
        newBalance: 900,
      });

      const result = await service.buy('user-1', 'item-1');

      expect(result.item.ownedAt).toBe(ownedAt.toISOString());
      expect(result.newBalance).toBe(900);
    });
  });

  describe('equip', () => {
    it('throws NotFoundError when item does not exist', async () => {
      mockFindItem.mockResolvedValue(null);

      await expect(service.equip('user-1', 'missing-id', true)).rejects.toThrow(NotFoundError);
    });

    it('returns { items } with ISO ownedAt on success', async () => {
      mockFindItem.mockResolvedValue(mockSkinItem);
      mockEquipAtomic.mockResolvedValue([{ itemId: 'item-1', ownedAt, equipped: true }]);

      const result = await service.equip('user-1', 'item-1', true);

      expect(result.items[0].ownedAt).toBe(ownedAt.toISOString());
      expect(result.items[0].equipped).toBe(true);
    });
  });

  describe('equipByAssetValue', () => {
    it('throws ForbiddenError (403) when outfit not owned', async () => {
      mockFindItemOwnedByAssetValue.mockResolvedValue(null);

      await expect(service.equipByAssetValue('user-1', 'SKIN', 'VINTAGE')).rejects.toThrow(
        ForbiddenError,
      );
      await expect(service.equipByAssetValue('user-1', 'SKIN', 'VINTAGE')).rejects.toThrow(
        'You do not own this cosmetic',
      );
    });

    it('calls equipAtomic with equip=true when owned item found', async () => {
      mockFindItemOwnedByAssetValue.mockResolvedValue({ itemId: 'item-1' });
      mockFindItem.mockResolvedValue(mockSkinItem);
      mockEquipAtomic.mockResolvedValue([]);

      await service.equipByAssetValue('user-1', 'SKIN', 'CASUAL');

      expect(mockEquipAtomic).toHaveBeenCalledWith(
        'user-1',
        { id: 'item-1', type: 'SKIN', assetValue: 'CASUAL' },
        true,
      );
    });

    it('calls equipAtomic with equip=false when baseline value passed and item is equipped', async () => {
      mockFindEquippedByType.mockResolvedValue({ itemId: 'item-1' });
      mockFindItem.mockResolvedValue(mockSkinItem);
      mockEquipAtomic.mockResolvedValue([]);

      await service.equipByAssetValue('user-1', 'SKIN', 'DEFAULT');

      expect(mockEquipAtomic).toHaveBeenCalledWith(
        'user-1',
        { id: 'item-1', type: 'SKIN', assetValue: 'CASUAL' },
        false,
      );
    });

    it('calls unequipUser when baseline passed and no item currently equipped', async () => {
      mockFindEquippedByType.mockResolvedValue(null);
      mockUnequipUser.mockResolvedValue(undefined);

      await service.equipByAssetValue('user-1', 'SKIN', 'DEFAULT');

      expect(mockUnequipUser).toHaveBeenCalledWith('user-1', 'SKIN');
      expect(mockEquipAtomic).not.toHaveBeenCalled();
    });

    it('handles null baseline for BACKGROUND type', async () => {
      mockFindEquippedByType.mockResolvedValue(null);
      mockUnequipUser.mockResolvedValue(undefined);

      await service.equipByAssetValue('user-1', 'BACKGROUND', null);

      expect(mockUnequipUser).toHaveBeenCalledWith('user-1', 'BACKGROUND');
    });
  });
});
