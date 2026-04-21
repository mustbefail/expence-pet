import type { SetBudgetInput } from '@expense-pet/shared';
import type { PrismaClient } from '@/prisma/client';
import { NotFoundError } from '@/shared/errors';
import { handlePrismaError } from '@/shared/prisma-error';

const budgetSelect = {
  id: true,
  amount: true,
  month: true,
  createdAt: true,
  updatedAt: true,
};

export class BudgetsService {
  constructor(private prisma: PrismaClient) {}

  async list(userId: string) {
    return this.prisma.budget.findMany({
      where: { userId },
      select: budgetSelect,
      orderBy: { month: 'desc' },
    });
  }

  async getCurrent(userId: string) {
    const month = new Date().toISOString().slice(0, 7); // YYYY-MM
    return this.prisma.budget.findUnique({
      where: { userId_month: { userId, month } },
      select: budgetSelect,
    });
  }

  async getByMonth(userId: string, month: string) {
    const budget = await this.prisma.budget.findUnique({
      where: { userId_month: { userId, month } },
      select: budgetSelect,
    });
    if (!budget) throw new NotFoundError(`Budget for ${month} not found`);
    return budget;
  }

  async set(userId: string, data: SetBudgetInput) {
    return this.prisma.budget
      .upsert({
        where: { userId_month: { userId, month: data.month } },
        create: { userId, amount: data.amount, month: data.month },
        update: { amount: data.amount },
        select: budgetSelect,
      })
      .catch(handlePrismaError);
  }

  async delete(userId: string, month: string) {
    const budget = await this.prisma.budget.findUnique({
      where: { userId_month: { userId, month } },
      select: budgetSelect,
    });
    if (!budget) throw new NotFoundError(`Budget for ${month} not found`);
    return this.prisma.budget
      .delete({ where: { userId_month: { userId, month } }, select: budgetSelect })
      .catch(handlePrismaError);
  }
}
