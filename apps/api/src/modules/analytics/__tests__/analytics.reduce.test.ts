import { describe, expect, it } from 'vitest';
import { Prisma } from '@/prisma/client';
import { reduceRegret, reduceTrends } from '../analytics.reduce';

const dec = (value: string) => new Prisma.Decimal(value);

describe('reduceTrends', () => {
  it('returns [] for empty input', () => {
    expect(reduceTrends([])).toEqual([]);
  });

  it('buckets dates into separate months at boundary', () => {
    const rows = [
      { date: new Date('2026-04-30T12:00:00.000Z'), amount: dec('100.00') },
      { date: new Date('2026-05-01T12:00:00.000Z'), amount: dec('50.00') },
    ];
    const result = reduceTrends(rows);
    const byMonth = new Map(result.map((r) => [r.month, r.spent.toFixed(2)]));
    expect(byMonth.get('2026-04')).toBe('100.00');
    expect(byMonth.get('2026-05')).toBe('50.00');
    expect(result).toHaveLength(2);
  });

  it('accumulates amounts exactly without float drift (0.1 + 0.2 = 0.30)', () => {
    const rows = [
      { date: new Date('2026-04-01T00:00:00.000Z'), amount: dec('0.1') },
      { date: new Date('2026-04-02T00:00:00.000Z'), amount: dec('0.2') },
    ];
    const result = reduceTrends(rows);
    expect(result).toHaveLength(1);
    expect(result[0].spent.toFixed(2)).toBe('0.30');
  });
});

describe('reduceRegret', () => {
  it('returns [] for empty input', () => {
    expect(reduceRegret([])).toEqual([]);
  });

  it('buckets dates into separate months at boundary', () => {
    const rows = [
      {
        categoryId: 1,
        date: new Date('2026-04-30T12:00:00.000Z'),
        amount: dec('100.00'),
        reflection: {
          answeredAt: new Date('2026-04-30T13:00:00.000Z'),
          sentiment: 'REGRET' as const,
        },
      },
      {
        categoryId: 1,
        date: new Date('2026-05-01T12:00:00.000Z'),
        amount: dec('50.00'),
        reflection: {
          answeredAt: new Date('2026-05-01T13:00:00.000Z'),
          sentiment: 'SATISFIED' as const,
        },
      },
    ];
    const result = reduceRegret(rows);
    const byMonth = new Map(result.map((r) => [r.month, r]));
    expect(byMonth.has('2026-04')).toBe(true);
    expect(byMonth.has('2026-05')).toBe(true);
    expect(byMonth.get('2026-04')?.answeredTotal.toFixed(2)).toBe('100.00');
    expect(byMonth.get('2026-05')?.answeredTotal.toFixed(2)).toBe('50.00');
  });

  it('all-REGRET cell: regretTotal equals answeredTotal', () => {
    const rows = [
      {
        categoryId: 2,
        date: new Date('2026-04-10T00:00:00.000Z'),
        amount: dec('300.00'),
        reflection: {
          answeredAt: new Date('2026-04-10T01:00:00.000Z'),
          sentiment: 'REGRET' as const,
        },
      },
      {
        categoryId: 2,
        date: new Date('2026-04-15T00:00:00.000Z'),
        amount: dec('100.00'),
        reflection: {
          answeredAt: new Date('2026-04-15T01:00:00.000Z'),
          sentiment: 'REGRET' as const,
        },
      },
    ];
    const result = reduceRegret(rows);
    expect(result).toHaveLength(1);
    expect(result[0].answeredTotal.toFixed(2)).toBe('400.00');
    expect(result[0].regretTotal.toFixed(2)).toBe('400.00');
  });

  it('no-REGRET cell: regretTotal is Decimal(0)', () => {
    const rows = [
      {
        categoryId: 3,
        date: new Date('2026-04-10T00:00:00.000Z'),
        amount: dec('200.00'),
        reflection: {
          answeredAt: new Date('2026-04-10T01:00:00.000Z'),
          sentiment: 'SATISFIED' as const,
        },
      },
    ];
    const result = reduceRegret(rows);
    expect(result).toHaveLength(1);
    expect(result[0].answeredTotal.toFixed(2)).toBe('200.00');
    expect(result[0].regretTotal.toFixed(2)).toBe('0.00');
  });

  it('unanswered reflection (answeredAt: null) is excluded entirely', () => {
    const rows = [
      {
        categoryId: 4,
        date: new Date('2026-04-10T00:00:00.000Z'),
        amount: dec('150.00'),
        reflection: { answeredAt: null, sentiment: 'REGRET' as const },
      },
      {
        categoryId: 4,
        date: new Date('2026-04-11T00:00:00.000Z'),
        amount: dec('50.00'),
        reflection: null,
      },
    ];
    expect(reduceRegret(rows)).toEqual([]);
  });

  it('mixed sentiments: NEUTRAL+SATISFIED in answeredTotal only, REGRET in both', () => {
    const rows = [
      {
        categoryId: 5,
        date: new Date('2026-04-01T00:00:00.000Z'),
        amount: dec('100.00'),
        reflection: {
          answeredAt: new Date('2026-04-01T01:00:00.000Z'),
          sentiment: 'NEUTRAL' as const,
        },
      },
      {
        categoryId: 5,
        date: new Date('2026-04-02T00:00:00.000Z'),
        amount: dec('100.00'),
        reflection: {
          answeredAt: new Date('2026-04-02T01:00:00.000Z'),
          sentiment: 'SATISFIED' as const,
        },
      },
      {
        categoryId: 5,
        date: new Date('2026-04-03T00:00:00.000Z'),
        amount: dec('50.00'),
        reflection: {
          answeredAt: new Date('2026-04-03T01:00:00.000Z'),
          sentiment: 'REGRET' as const,
        },
      },
    ];
    const result = reduceRegret(rows);
    expect(result).toHaveLength(1);
    expect(result[0].answeredTotal.toFixed(2)).toBe('250.00');
    expect(result[0].regretTotal.toFixed(2)).toBe('50.00');
  });

  it('multi-category: both categoryIds produced correctly', () => {
    const rows = [
      {
        categoryId: 10,
        date: new Date('2026-04-05T00:00:00.000Z'),
        amount: dec('500.00'),
        reflection: {
          answeredAt: new Date('2026-04-05T01:00:00.000Z'),
          sentiment: 'REGRET' as const,
        },
      },
      {
        categoryId: 20,
        date: new Date('2026-04-06T00:00:00.000Z'),
        amount: dec('300.00'),
        reflection: {
          answeredAt: new Date('2026-04-06T01:00:00.000Z'),
          sentiment: 'SATISFIED' as const,
        },
      },
    ];
    const result = reduceRegret(rows);
    const byCat = new Map(result.map((r) => [r.categoryId, r]));
    expect(byCat.has(10)).toBe(true);
    expect(byCat.has(20)).toBe(true);
    expect(byCat.get(10)?.answeredTotal.toFixed(2)).toBe('500.00');
    expect(byCat.get(10)?.regretTotal.toFixed(2)).toBe('500.00');
    expect(byCat.get(20)?.answeredTotal.toFixed(2)).toBe('300.00');
    expect(byCat.get(20)?.regretTotal.toFixed(2)).toBe('0.00');
  });

  it('Decimal exactness: 0.1 + 0.2 accumulates to 0.30 without float drift', () => {
    const rows = [
      {
        categoryId: 6,
        date: new Date('2026-04-01T00:00:00.000Z'),
        amount: dec('0.1'),
        reflection: {
          answeredAt: new Date('2026-04-01T01:00:00.000Z'),
          sentiment: 'REGRET' as const,
        },
      },
      {
        categoryId: 6,
        date: new Date('2026-04-02T00:00:00.000Z'),
        amount: dec('0.2'),
        reflection: {
          answeredAt: new Date('2026-04-02T01:00:00.000Z'),
          sentiment: 'REGRET' as const,
        },
      },
    ];
    const result = reduceRegret(rows);
    expect(result).toHaveLength(1);
    expect(result[0].answeredTotal.toFixed(2)).toBe('0.30');
    expect(result[0].regretTotal.toFixed(2)).toBe('0.30');
  });
});
