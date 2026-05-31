import type { SetBudgetInput } from '@expense-pet/shared';
import type { PrismaClient } from '@/prisma/client';
import { handlePrismaError } from '@/shared/prisma-error';
import { monthRangeUTC } from '@/shared/utils';

const budgetSelect = {
  id: true,
  amount: true,
  month: true,
  createdAt: true,
  updatedAt: true,
};

export class BudgetsRepository {
  constructor(private prisma: PrismaClient) {}

  async list(userId: string) {
    return this.prisma.budget.findMany({
      where: { userId },
      select: budgetSelect,
      orderBy: { month: 'desc' },
    });
  }

  async findByUserMonth(userId: string, month: string) {
    return this.prisma.budget.findUnique({
      where: { userId_month: { userId, month } },
      select: budgetSelect,
    });
  }

  async upsert(userId: string, data: SetBudgetInput) {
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
    return this.prisma.budget
      .delete({ where: { userId_month: { userId, month } }, select: budgetSelect })
      .catch(handlePrismaError);
  }

  async aggregateMonth(userId: string, month: string) {
    const range = monthRangeUTC(month);
    const totals = await this.prisma.expense.aggregate({
      where: { userId, date: range },
      _sum: { amount: true },
    });
    const activeDays = await this.prisma.expense.groupBy({
      by: ['date'],
      where: { userId, date: range },
    });
    return { spent: totals._sum.amount, activeDays: activeDays.length };
  }
}
