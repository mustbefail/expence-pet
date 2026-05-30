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

  // A category is usable by a user if they own it or it is a global default (userId = null).
  private async assertCategoryUsable(userId: string, categoryId: number) {
    const usable = await this.prisma.category.findFirst({
      where: { id: categoryId, OR: [{ userId }, { userId: null }] },
      select: { id: true },
    });
    if (!usable) throw new NotFoundError('Category not found or you do not have access to it');
  }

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
    await this.assertCategoryUsable(userId, data.categoryId);

    return this.prisma.expense.create({
      data: { ...data, userId, date: new Date(data.date) },
      select: expenseSelect,
    });
  }

  async update(userId: string, expenseId: string, data: UpdateExpenseInput) {
    await this.getById(userId, expenseId);

    if (data.categoryId) {
      await this.assertCategoryUsable(userId, data.categoryId);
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
