import type { ReflectionSentiment } from '@expense-pet/shared';
import { Prisma } from '@/prisma/client';

export function reduceTrends(
  rows: Array<{ date: Date; amount: Prisma.Decimal }>,
): Array<{ month: string; spent: Prisma.Decimal }> {
  const map = new Map<string, Prisma.Decimal>();

  for (const row of rows) {
    const month = row.date.toISOString().slice(0, 7);
    const prev = map.get(month) ?? new Prisma.Decimal(0);
    map.set(month, prev.plus(row.amount));
  }

  return Array.from(map.entries()).map(([month, spent]) => ({ month, spent }));
}

export function reduceRegret(
  rows: Array<{
    categoryId: number;
    date: Date;
    amount: Prisma.Decimal;
    reflection: { answeredAt: Date | null; sentiment: ReflectionSentiment | null } | null;
  }>,
): Array<{
  categoryId: number;
  month: string;
  answeredTotal: Prisma.Decimal;
  regretTotal: Prisma.Decimal;
}> {
  const map = new Map<
    string,
    {
      categoryId: number;
      month: string;
      answeredTotal: Prisma.Decimal;
      regretTotal: Prisma.Decimal;
    }
  >();

  for (const row of rows) {
    if (row.reflection?.answeredAt == null) continue;

    const month = row.date.toISOString().slice(0, 7);
    const key = `${row.categoryId}|${month}`;
    const prev = map.get(key) ?? {
      categoryId: row.categoryId,
      month,
      answeredTotal: new Prisma.Decimal(0),
      regretTotal: new Prisma.Decimal(0),
    };

    const updated = {
      ...prev,
      answeredTotal: prev.answeredTotal.plus(row.amount),
      regretTotal:
        row.reflection?.sentiment === 'REGRET'
          ? prev.regretTotal.plus(row.amount)
          : prev.regretTotal,
    };

    map.set(key, updated);
  }

  return Array.from(map.values());
}
