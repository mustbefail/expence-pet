import type {
  AnalyticsActivity,
  AnalyticsCategory,
  AnalyticsSummary,
  AnalyticsTrend,
} from '@expense-pet/shared';
import { Prisma } from '@/prisma/client';
import type { AnalyticsRepository } from './analytics.repository';

const MISSING_TITLE = 'Без назви';

const toAmount = (value: Prisma.Decimal | string | number | null | undefined) =>
  new Prisma.Decimal(value ?? 0).toFixed(2);

const monthListUTC = (from: Date, to: Date): string[] => {
  const months: string[] = [];
  const cursor = new Date(Date.UTC(from.getUTCFullYear(), from.getUTCMonth(), 1));
  while (cursor < to) {
    months.push(cursor.toISOString().slice(0, 7));
    cursor.setUTCMonth(cursor.getUTCMonth() + 1);
  }
  return months;
};

export class AnalyticsService {
  constructor(private repository: AnalyticsRepository) {}

  async categories(userId: string, month: string): Promise<AnalyticsCategory[]> {
    const { rows, titles } = await this.repository.categoriesByMonth(userId, month);

    const entries = rows.map((row) => ({
      categoryId: row.categoryId,
      title: titles.get(row.categoryId) ?? MISSING_TITLE,
      total: row._sum.amount ?? new Prisma.Decimal(0),
    }));

    const grandTotal = entries.reduce((sum, entry) => sum.plus(entry.total), new Prisma.Decimal(0));

    if (grandTotal.isZero()) return [];

    const withShares = entries.map((entry) => {
      const exact = entry.total.div(grandTotal).times(100);
      const floor = exact.floor();
      return {
        categoryId: entry.categoryId,
        title: entry.title,
        total: entry.total.toFixed(2),
        floor: floor.toNumber(),
        remainder: exact.minus(floor),
      };
    });

    const assigned = withShares.reduce((sum, entry) => sum + entry.floor, 0);
    let leftover = 100 - assigned;

    const order = withShares
      .map((entry, index) => ({ index, remainder: entry.remainder }))
      .sort((a, b) => {
        const cmp = b.remainder.comparedTo(a.remainder);
        return cmp !== 0 ? cmp : b.index - a.index;
      });

    const pcts = withShares.map((entry) => entry.floor);
    for (const { index } of order) {
      if (leftover <= 0) break;
      pcts[index] += 1;
      leftover -= 1;
    }

    return withShares.map((entry, index) => ({
      categoryId: entry.categoryId,
      title: entry.title,
      total: entry.total,
      pct: pcts[index],
    }));
  }

  async activity(userId: string, from: Date, to: Date): Promise<AnalyticsActivity[]> {
    const rows = await this.repository.activityByRange(userId, from, to);

    return rows.map((row) => ({
      date: new Date(row.date).toISOString().slice(0, 10),
      count: row._count,
      total: toAmount(row._sum.amount),
    }));
  }

  async trends(userId: string, from: Date, to: Date): Promise<AnalyticsTrend[]> {
    const { rows, budgets } = await this.repository.trendsByRange(userId, from, to);

    const spentByMonth = new Map(rows.map((row) => [row.month, row.spent]));
    const budgetByMonth = new Map(budgets.map((budget) => [budget.month, budget.amount]));

    return monthListUTC(from, to).map((month) => {
      const spent = spentByMonth.get(month);
      const budget = budgetByMonth.get(month);
      return {
        month,
        spent: spent !== undefined ? toAmount(spent) : '0',
        budget: budget !== undefined ? toAmount(budget) : null,
      };
    });
  }

  async summary(userId: string, month: string): Promise<AnalyticsSummary> {
    const { totalSpent, expenseCount, daysActive, categories, titles } =
      await this.repository.summaryByMonth(userId, month);

    let top: { categoryId: number; total: Prisma.Decimal } | null = null;
    for (const row of categories) {
      const total = row._sum.amount ?? new Prisma.Decimal(0);
      if (
        top === null ||
        total.greaterThan(top.total) ||
        (total.equals(top.total) && row.categoryId < top.categoryId)
      ) {
        top = { categoryId: row.categoryId, total };
      }
    }

    return {
      totalSpent: expenseCount > 0 ? toAmount(totalSpent) : '0',
      expenseCount,
      daysActive,
      topCategory: top
        ? { categoryId: top.categoryId, title: titles.get(top.categoryId) ?? MISSING_TITLE }
        : null,
    };
  }
}
