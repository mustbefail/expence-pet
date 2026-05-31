import { Prisma, type PrismaClient } from '@/prisma/client';
import { monthRangeUTC } from '@/shared/utils';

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
    const rows = await this.prisma.$queryRaw<
      Array<{
        categoryId: number;
        month: string;
        answeredTotal: Prisma.Decimal;
        regretTotal: Prisma.Decimal | null;
      }>
    >(
      Prisma.sql`
        SELECT
          e.category_id            AS "categoryId",
          to_char(e.date, 'YYYY-MM') AS month,
          SUM(e.amount)            AS "answeredTotal",
          SUM(e.amount) FILTER (WHERE r.sentiment = 'REGRET') AS "regretTotal"
        FROM expense_reflections r
        JOIN expenses e ON e.id = r.expense_id
        WHERE e.user_id = ${userId} AND e.date >= ${from} AND e.date < ${to} AND r.answered_at IS NOT NULL
        GROUP BY e.category_id, to_char(e.date, 'YYYY-MM')
      `,
    );

    const ids = [...new Set(rows.map((row) => row.categoryId))];
    const categories = await this.prisma.category.findMany({
      where: { id: { in: ids } },
      select: { id: true, title: true },
    });

    const titles = new Map(categories.map((category) => [category.id, category.title]));

    return { rows, titles };
  }

  async trendsByRange(userId: string, from: Date, to: Date) {
    const rows = await this.prisma.$queryRaw<Array<{ month: string; spent: string }>>(
      Prisma.sql`
        SELECT to_char(date, 'YYYY-MM') AS month, SUM(amount) AS spent
        FROM expenses
        WHERE user_id = ${userId} AND date >= ${from} AND date < ${to}
        GROUP BY 1
      `,
    );

    const budgets = await this.prisma.budget.findMany({
      where: { userId },
      select: { month: true, amount: true },
    });

    return { rows, budgets };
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
