import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Prisma } from '@/prisma/client';
import type { AnalyticsRepository } from '../analytics.repository';
import { AnalyticsService } from '../analytics.service';

const mockCategoriesByMonth = vi.fn();
const mockActivityByRange = vi.fn();
const mockTrendsByRange = vi.fn();
const mockSummaryByMonth = vi.fn();

const mockRepository = {
  categoriesByMonth: mockCategoriesByMonth,
  activityByRange: mockActivityByRange,
  trendsByRange: mockTrendsByRange,
  summaryByMonth: mockSummaryByMonth,
} as unknown as AnalyticsRepository;

const decimal = (value: string) => new Prisma.Decimal(value);

describe('AnalyticsService', () => {
  let service: AnalyticsService;

  beforeEach(() => {
    vi.clearAllMocks();
    service = new AnalyticsService(mockRepository);
  });

  describe('categories', () => {
    it('computes pct with largest-remainder rounding summing to 100', async () => {
      mockCategoriesByMonth.mockResolvedValue({
        rows: [
          { categoryId: 1, _sum: { amount: decimal('100.00') } },
          { categoryId: 2, _sum: { amount: decimal('100.00') } },
          { categoryId: 3, _sum: { amount: decimal('100.00') } },
        ],
        titles: new Map([
          [1, 'Food'],
          [2, 'Transport'],
          [3, 'Fun'],
        ]),
      });

      const result = await service.categories('user-1', '2026-02');

      expect(result.map((c) => c.pct)).toEqual([33, 33, 34]);
      expect(result.reduce((sum, c) => sum + c.pct, 0)).toBe(100);
      expect(result.map((c) => c.total)).toEqual(['100.00', '100.00', '100.00']);
    });

    it('returns [] when the month has no expenses', async () => {
      mockCategoriesByMonth.mockResolvedValue({ rows: [], titles: new Map() });

      const result = await service.categories('user-1', '2026-02');

      expect(result).toEqual([]);
    });

    it('falls back to a placeholder title when the category title is missing', async () => {
      mockCategoriesByMonth.mockResolvedValue({
        rows: [{ categoryId: 9, _sum: { amount: decimal('50.00') } }],
        titles: new Map(),
      });

      const result = await service.categories('user-1', '2026-02');

      expect(result).toEqual([{ categoryId: 9, title: 'Без назви', total: '50.00', pct: 100 }]);
    });
  });

  describe('summary', () => {
    it('returns "0.00" total and null topCategory for an empty month', async () => {
      mockSummaryByMonth.mockResolvedValue({
        totalSpent: null,
        expenseCount: 0,
        daysActive: 0,
        categories: [],
        titles: new Map(),
      });

      const result = await service.summary('user-1', '2026-02');

      expect(result).toEqual({
        totalSpent: '0.00',
        expenseCount: 0,
        daysActive: 0,
        topCategory: null,
      });
    });

    it('breaks topCategory ties by lowest categoryId', async () => {
      mockSummaryByMonth.mockResolvedValue({
        totalSpent: decimal('200.00'),
        expenseCount: 2,
        daysActive: 1,
        categories: [
          { categoryId: 5, _sum: { amount: decimal('100.00') } },
          { categoryId: 2, _sum: { amount: decimal('100.00') } },
        ],
        titles: new Map([
          [5, 'Five'],
          [2, 'Two'],
        ]),
      });

      const result = await service.summary('user-1', '2026-02');

      expect(result.totalSpent).toBe('200.00');
      expect(result.topCategory).toEqual({ categoryId: 2, title: 'Two' });
    });
  });

  describe('trends', () => {
    it('gap-fills each month in the range with "0.00" spent and null budget', async () => {
      mockTrendsByRange.mockResolvedValue({
        rows: [{ month: '2026-01', spent: '300.00' }],
        budgets: [{ month: '2026-01', amount: decimal('400.00') }],
      });

      const from = new Date(Date.UTC(2026, 0, 1));
      const to = new Date(Date.UTC(2026, 2, 1));

      const result = await service.trends('user-1', from, to);

      expect(result).toEqual([
        { month: '2026-01', spent: '300.00', budget: '400.00' },
        { month: '2026-02', spent: '0.00', budget: null },
      ]);
    });
  });

  describe('activity', () => {
    it('maps dates to YYYY-MM-DD and totals to strings', async () => {
      mockActivityByRange.mockResolvedValue([
        { date: new Date(Date.UTC(2026, 1, 3)), _count: 2, _sum: { amount: decimal('75.50') } },
      ]);

      const from = new Date(Date.UTC(2026, 1, 1));
      const to = new Date(Date.UTC(2026, 2, 1));

      const result = await service.activity('user-1', from, to);

      expect(result).toEqual([{ date: '2026-02-03', count: 2, total: '75.50' }]);
    });
  });
});
