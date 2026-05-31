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

  async findSettledMonths(userId: string) {
    const rows = await this.prisma.monthlySettlement.findMany({
      where: { userId },
      select: { month: true },
    });
    return new Set(rows.map((r) => r.month));
  }

  async settleMonthAtomic(userId: string, month: string, points: number): Promise<boolean> {
    return this.prisma.$transaction(async (tx) => {
      const { count } = await tx.monthlySettlement.createMany({
        data: [{ userId, month, points }],
        skipDuplicates: true,
      });
      if (count === 1) {
        await tx.user.update({ where: { id: userId }, data: { points: { increment: points } } });
        return true;
      }
      return false;
    });
  }

  async getPoints(userId: string) {
    return this.prisma.user.findUniqueOrThrow({
      where: { id: userId },
      select: { points: true },
    });
  }
}
