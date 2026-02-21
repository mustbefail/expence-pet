import type {
  CreateExpenseInput,
  ListExpensesQuery,
  UpdateExpenseInput,
} from '@expense-pet/shared/';
import type { Expense } from '@/prisma/browser';
import type { PrismaClient } from '@/prisma/client';
import { ForbiddenError, NotFoundError } from '../../shared/errors';
import { nextMonth } from '../../shared/utils';

export class ExpensesService {
  constructor(private prisma: PrismaClient) {}

  async list(userId: string, query: ListExpensesQuery) {
    const { month, categoryId, page = 1, limit = 20 } = query;
    const where = {
      userId,
      ...(categoryId && { categoryId }),
      ...(month && {
        date: {
          gte: new Date(`${month}-01`),
          lt: new Date(nextMonth(month)),
        },
      }),
    };

    const [expenses, total] = await Promise.all([
      this.prisma.expense.findMany({
        where,
        orderBy: { date: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.expense.count({ where }),
    ]);

    return {
      expenses,
      pagination: { page, limit, total },
    };
  }

  async getById(userId: string, expenseId: string) {
    const expense = await this.prisma.expense.findUnique({ where: { id: expenseId } });

    if (!expense) throw new NotFoundError('Expense not found');
    if (expense.userId !== userId) throw new ForbiddenError('This expense does not belong to you');

    return expense;
  }

  async create(userId: string, data: CreateExpenseInput): Promise<Expense> {
    return this.prisma.expense.create({
      data: {
        ...data,
        userId,
        date: new Date(data.date),
      },
    });
  }

  async update(userId: string, expenseId: string, data: UpdateExpenseInput) {
    await this.getById(userId, expenseId);

    return this.prisma.expense.update({
      where: { id: expenseId },
      data: {
        ...data,
        date: data.date ? new Date(data.date) : undefined,
      },
    });
  }

  async delete(userId: string, expenseId: string) {
    await this.getById(userId, expenseId);
    return this.prisma.expense.delete({ where: { id: expenseId } });
  }
}
