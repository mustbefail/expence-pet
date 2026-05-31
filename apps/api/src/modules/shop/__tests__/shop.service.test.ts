import { beforeEach, describe, expect, it, vi } from 'vitest';
import { NotFoundError } from '@/shared/errors';
import type { ShopRepository } from '../shop.repository';
import { ShopService } from '../shop.service';

const mockListCatalog = vi.fn();
const mockFindItem = vi.fn();
const mockListInventory = vi.fn();

const mockRepository = {
  listCatalog: mockListCatalog,
  findItem: mockFindItem,
  listInventory: mockListInventory,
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
      const ownedAt = new Date('2026-03-15T10:00:00.000Z');
      mockListInventory.mockResolvedValue([{ itemId: 'item-1', ownedAt, equipped: true }]);

      const result = await service.inventory('user-123');

      expect(result).toHaveProperty('items');
      expect(result.items[0].ownedAt).toBe(ownedAt.toISOString());
    });

    it('maps equipped field correctly', async () => {
      const ownedAt = new Date('2026-03-15T10:00:00.000Z');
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
});
