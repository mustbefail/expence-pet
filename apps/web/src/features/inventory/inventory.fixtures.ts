import type { InventoryItem } from '@/features/shop';

export const INVENTORY_FIXTURES: InventoryItem[] = [
  {
    itemId: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
    ownedAt: '2026-05-01T10:00:00.000Z',
    equipped: true,
  },
  {
    itemId: 'b2c3d4e5-f6a7-8901-bcde-f12345678901',
    ownedAt: '2026-05-05T14:30:00.000Z',
    equipped: false,
  },
  {
    itemId: 'e5f6a7b8-c9d0-1234-efab-345678901234',
    ownedAt: '2026-05-10T09:00:00.000Z',
    equipped: true,
  },
  {
    itemId: 'a7b8c9d0-e1f2-3456-abcd-567890123456',
    ownedAt: '2026-05-12T16:00:00.000Z',
    equipped: true,
  },
];
