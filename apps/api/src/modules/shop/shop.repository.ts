import type { PrismaClient, ShopItemType } from '@/prisma/client';
import { BadRequestError, ForbiddenError, NotFoundError } from '@/shared/errors';
import { handlePrismaError } from '@/shared/prisma-error';
import { EQUIP_TARGET, UNEQUIP_TARGET } from './shop.constants';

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

  async buyAtomic(userId: string, item: { id: string; pricePoints: number }) {
    return this.prisma
      .$transaction(async (tx) => {
        const { count } = await tx.user.updateMany({
          where: { id: userId, points: { gte: item.pricePoints } },
          data: { points: { decrement: item.pricePoints } },
        });
        if (count === 0) throw new BadRequestError('Insufficient points');
        const created = await tx.inventoryItem.create({
          data: { userId, itemId: item.id },
          select: { itemId: true, ownedAt: true, equipped: true },
        });
        const user = await tx.user.findUniqueOrThrow({
          where: { id: userId },
          select: { points: true },
        });
        return { item: created, newBalance: user.points };
      })
      .catch(handlePrismaError);
  }

  async equipAtomic(
    userId: string,
    item: { id: string; type: string; assetValue: string | null },
    equip: boolean,
  ) {
    return this.prisma.$transaction(async (tx) => {
      const owned = await tx.inventoryItem.findUnique({
        where: { userId_itemId: { userId, itemId: item.id } },
      });
      if (!owned) throw new NotFoundError('Item not owned');
      if (equip) {
        const equipData = EQUIP_TARGET[item.type]?.(item.assetValue ?? '');
        if (equipData) {
          await tx.user.update({ where: { id: userId }, data: equipData });
        }
        await tx.inventoryItem.updateMany({
          where: { userId, equipped: true, item: { type: item.type as ShopItemType } },
          data: { equipped: false },
        });
        await tx.inventoryItem.update({
          where: { userId_itemId: { userId, itemId: item.id } },
          data: { equipped: true },
        });
      } else {
        const unequipData = UNEQUIP_TARGET[item.type];
        if (unequipData) {
          await tx.user.update({ where: { id: userId }, data: unequipData });
        }
        await tx.inventoryItem.update({
          where: { userId_itemId: { userId, itemId: item.id } },
          data: { equipped: false },
        });
      }
      return tx.inventoryItem.findMany({
        where: { userId },
        select: { itemId: true, ownedAt: true, equipped: true },
        orderBy: { ownedAt: 'desc' },
      });
    });
  }

  async findItemOwnedByAssetValue(userId: string, type: string, assetValue: string) {
    return this.prisma.inventoryItem.findFirst({
      where: { userId, item: { type: type as ShopItemType, assetValue } },
      select: { itemId: true },
    });
  }

  async findEquippedByType(userId: string, type: string) {
    return this.prisma.inventoryItem.findFirst({
      where: { userId, equipped: true, item: { type: type as ShopItemType } },
      select: { itemId: true },
    });
  }

  async unequipUser(userId: string, type: string) {
    const unequipData = UNEQUIP_TARGET[type];
    if (!unequipData) throw new ForbiddenError('Unknown cosmetic type');
    await this.prisma.inventoryItem.updateMany({
      where: { userId, equipped: true, item: { type: type as ShopItemType } },
      data: { equipped: false },
    });
    await this.prisma.user.update({ where: { id: userId }, data: unequipData });
  }
}
