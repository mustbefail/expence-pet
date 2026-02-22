import type { CreateCategoryInput } from '@expense-pet/shared';
import type { PrismaClient } from '@/prisma/client';

export class CategoriesRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async create(userId: string, data: CreateCategoryInput) {
    return this.prisma.$transaction(async (tx) => {
      const category = await tx.category.create({ data: { ...data } });
      await tx.userCategory.create({ data: { userId, categoryId: category.id } });
      return category;
    });
  }

  async update(categoryId: number, data: CreateCategoryInput) {
    return this.prisma.category.update({ where: { id: categoryId }, data });
  }

  async delete(categoryId: number) {
    return this.prisma.category.delete({ where: { id: categoryId } });
  }

  async findUserCategory(userId: string, categoryId: number) {
    return this.prisma.userCategory.findUnique({
      where: { userId_categoryId: { userId, categoryId } },
      include: { category: true },
    });
  }

  async getUserCategories(userId: string) {
    return this.prisma.category.findMany({
      where: { users: { some: { userId } } },
    });
  }

  async findBaseCategory() {
    return this.prisma.category.findFirst({ where: { isBase: true } });
  }

  async reassignExpenses(fromId: number, toId: number, userId: string) {
    await this.prisma.expense.updateMany({
      where: { categoryId: fromId, userId },
      data: { categoryId: toId },
    });
  }
}
