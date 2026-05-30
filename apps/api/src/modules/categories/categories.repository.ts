import type { CreateCategoryInput } from '@expense-pet/shared';
import type { PrismaClient } from '@/prisma/client';
import { handlePrismaError } from '@/shared/prisma-error';

export class CategoriesRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async create(userId: string, data: CreateCategoryInput) {
    // duplicate (userId, title) -> P2002 -> ConflictError
    return this.prisma.category.create({ data: { ...data, userId } }).catch(handlePrismaError);
  }

  async update(categoryId: number, data: CreateCategoryInput) {
    return this.prisma.category
      .update({ where: { id: categoryId }, data })
      .catch(handlePrismaError);
  }

  // Owned by this user only — default categories (userId = null) never match.
  async findOwnedCategory(userId: string, categoryId: number) {
    return this.prisma.category.findFirst({ where: { id: categoryId, userId } });
  }

  async getUserCategories(userId: string) {
    return this.prisma.category.findMany({
      where: { OR: [{ userId }, { userId: null }] },
      orderBy: { id: 'asc' },
    });
  }

  async findBaseCategory() {
    return this.prisma.category.findFirst({ where: { isBase: true, userId: null } });
  }

  async deleteAndReassign(userId: string, categoryId: number, baseId: number) {
    return this.prisma.$transaction(async (tx) => {
      await tx.expense.updateMany({
        where: { categoryId, userId },
        data: { categoryId: baseId },
      });
      return tx.category.delete({ where: { id: categoryId } });
    });
  }
}
