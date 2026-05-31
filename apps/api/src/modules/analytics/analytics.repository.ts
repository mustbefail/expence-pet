import type { PrismaClient } from '@/prisma/client';
import { monthRangeUTC } from '@/shared/utils';
import { reduceRegret, reduceTrends } from './analytics.reduce';

export class AnalyticsRepository {
  constructor(private prisma: PrismaClient) {}

  async categoriesByMonth(userId: string, month: string) {
    const grouped = await this.prisma.expense.groupBy({
      by: ['categoryId'],
      where: { userId, date: monthRangeUTC(month) },
      _sum: { amount: true },
    });

    const ids = grouped.map((row) => row.categoryId);
    const categories = await this.prisma.category.findMany({
      where: { id: { in: ids } },
      select: { id: true, title: true },
    });

    const titles = new Map(categories.map((category) => [category.id, category.title]));

    return { rows: grouped, titles };
  }

  async activityByRange(userId: string, from: Date, to: Date) {
    return this.prisma.expense.groupBy({
      by: ['date'],
      where: { userId, date: { gte: from, lt: to } },
      _count: true,
      _sum: { amount: true },
    });
  }

  async regretByRange(userId: string, from: Date, to: Date) {
    const fetched = await this.prisma.expense.findMany({
      where: { userId, date: { gte: from, lt: to }, reflection: { answeredAt: { not: null } } },
      select: {
        categoryId: true,
        date: true,
        amount: true,
        reflection: { select: { answeredAt: true, sentiment: true } },
      },
    });

    const rows = reduceRegret(fetched);

    const ids = [...new Set(rows.map((row) => row.categoryId))];
    const categories = await this.prisma.category.findMany({
      where: { id: { in: ids } },
      select: { id: true, title: true },
    });

    const titles = new Map(categories.map((category) => [category.id, category.title]));

    return { rows, titles };
  }

  async trendsByRange(userId: string, from: Date, to: Date) {
    const fetched = await this.prisma.expense.findMany({
      where: { userId, date: { gte: from, lt: to } },
      select: { date: true, amount: true },
    });

    const budgets = await this.prisma.budget.findMany({
      where: { userId },
      select: { month: true, amount: true },
    });

    return { rows: reduceTrends(fetched), budgets };
  }

  async summaryByMonth(userId: string, month: string) {
    const range = monthRangeUTC(month);

    const totals = await this.prisma.expense.aggregate({
      where: { userId, date: range },
      _sum: { amount: true },
      _count: true,
    });

    const activeDays = await this.prisma.expense.groupBy({
      by: ['date'],
      where: { userId, date: range },
    });

    const { rows, titles } = await this.categoriesByMonth(userId, month);

    return {
      totalSpent: totals._sum.amount,
      expenseCount: totals._count,
      daysActive: activeDays.length,
      categories: rows,
      titles,
    };
  }
}
