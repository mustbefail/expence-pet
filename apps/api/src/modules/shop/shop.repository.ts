import type { PrismaClient } from '@/prisma/client';

export class ShopRepository {
  constructor(private prisma: PrismaClient) {}

  async listCatalog() {
    return this.prisma.shopItem.findMany({
      orderBy: [{ type: 'asc' }, { pricePoints: 'asc' }],
    });
  }

  async findItem(id: string) {
    return this.prisma.shopItem.findUnique({ where: { id } });
  }

  async listInventory(userId: string) {
    return this.prisma.inventoryItem.findMany({
      where: { userId },
      select: { itemId: true, ownedAt: true, equipped: true },
      orderBy: { ownedAt: 'desc' },
    });
  }
}
