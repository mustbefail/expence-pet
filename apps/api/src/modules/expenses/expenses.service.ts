import type {
  CreateExpenseInput,
  ListExpensesQuery,
  UpdateExpenseInput,
} from '@expense-pet/shared';
import type { Prisma, PrismaClient } from '@/prisma/client';
import { NotFoundError } from '@/shared/errors';
import { paginate } from '@/shared/pagination';
import { handlePrismaError } from '@/shared/prisma-error';
import { nextMonth } from '@/shared/utils';

const expenseSelect = {
  id: true,
  amount: true,
  description: true,
  date: true,
  category: { select: { id: true, title: true } },
};

export class ExpensesService {
  constructor(private prisma: PrismaClient) {}

  async list(userId: string, query: ListExpensesQuery) {
    const { month, categoriesId, page = 1, limit = 20 } = query;
    const where: Prisma.ExpenseWhereInput = {
      userId,
      ...(categoriesId?.length && { categoryId: { in: categoriesId } }),
      ...(month && {
        date: {
          gte: new Date(`${month}-01`),
          lt: new Date(nextMonth(month)),
        },
      }),
    };

    const [items, total] = await Promise.all([
      this.prisma.expense.findMany({
        where,
        select: expenseSelect,
        orderBy: { date: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.expense.count({ where }),
    ]);

    const { data: expenses, pagination } = paginate(items, total, query);

    return { expenses, pagination };
  }

  async getById(userId: string, expenseId: string) {
    const expense = await this.prisma.expense.findFirst({
      where: { id: expenseId, userId },
      select: expenseSelect,
    });
    if (!expense) throw new NotFoundError('Expense not found');
    return expense;
  }

  async create(userId: string, data: CreateExpenseInput) {
    const { categoryId } = data;

    const category = await this.prisma.category.findUnique({
      where: { id: categoryId },
      select: { id: true, isDefault: true },
    });
    if (!category) throw new NotFoundError('Category not found or user does not have access');

    if (category.isDefault) {
      return this.prisma.$transaction(async (tx) => {
        await tx.userCategory.upsert({
          where: { userId_categoryId: { userId, categoryId } },
          create: { userId, categoryId },
          update: {},
        });
        return tx.expense.create({
          data: { ...data, userId, date: new Date(data.date) },
          select: expenseSelect,
        });
      });
    }

    const userCategory = await this.prisma.userCategory.findUnique({
      where: { userId_categoryId: { userId, categoryId } },
    });
    if (!userCategory) throw new NotFoundError('Category not found or user does not have access');

    return this.prisma.expense.create({
      data: { ...data, userId, date: new Date(data.date) },
      select: expenseSelect,
    });
  }

  async update(userId: string, expenseId: string, data: UpdateExpenseInput) {
    const { categoryId } = data;
    await this.getById(userId, expenseId);

    if (categoryId) {
      const category = await this.prisma.category.findUnique({
        where: { id: categoryId },
        select: { id: true, isDefault: true },
      });
      if (!category) throw new NotFoundError('Category not found or user does not have access');

      if (category.isDefault) {
        return this.prisma
          .$transaction(async (tx) => {
            await tx.userCategory.upsert({
              where: { userId_categoryId: { userId, categoryId } },
              create: { userId, categoryId },
              update: {},
            });
            return tx.expense.update({
              where: { id: expenseId },
              data: { ...data, date: data.date ? new Date(data.date) : undefined },
              select: expenseSelect,
            });
          })
          .catch(handlePrismaError);
      }

      const userCategory = await this.prisma.userCategory.findUnique({
        where: { userId_categoryId: { userId, categoryId } },
      });
      if (!userCategory) throw new NotFoundError('Category not found or user does not have access');
    }

    return this.prisma.expense
      .update({
        where: { id: expenseId },
        data: { ...data, date: data.date ? new Date(data.date) : undefined },
        select: expenseSelect,
      })
      .catch(handlePrismaError);
  }

  async delete(userId: string, expenseId: string) {
    await this.getById(userId, expenseId);
    return this.prisma.expense
      .delete({ where: { id: expenseId }, select: expenseSelect })
      .catch(handlePrismaError);
  }
}
