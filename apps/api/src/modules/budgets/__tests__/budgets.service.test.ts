import { beforeEach, describe, expect, it, vi } from 'vitest';
import { NotFoundError } from '@/shared/errors';
import { honestyMultiplier, spendMultiplier } from '../budgets.constants';
import type { BudgetsRepository } from '../budgets.repository';
import { BudgetsService } from '../budgets.service';

const mockList = vi.fn();
const mockFindByUserMonth = vi.fn();
const mockUpsert = vi.fn();
const mockDelete = vi.fn();
const mockAggregateMonth = vi.fn();
const mockFindSettledMonths = vi.fn();
const mockSettleMonthAtomic = vi.fn();
const mockGetPoints = vi.fn();

const mockRepository = {
  list: mockList,
  findByUserMonth: mockFindByUserMonth,
  upsert: mockUpsert,
  delete: mockDelete,
  aggregateMonth: mockAggregateMonth,
  findSettledMonths: mockFindSettledMonths,
  settleMonthAtomic: mockSettleMonthAtomic,
  getPoints: mockGetPoints,
} as unknown as BudgetsRepository;

const mockBudget = {
  id: 'budget-1',
  amount: '500.00',
  month: '2026-02',
  createdAt: new Date(),
  updatedAt: new Date(),
};

describe('BudgetsService', () => {
  let service: BudgetsService;

  beforeEach(() => {
    vi.clearAllMocks();
    service = new BudgetsService(mockRepository);
  });

  describe('list', () => {
    it('delegates to the repository', async () => {
      mockList.mockResolvedValue([mockBudget]);

      const result = await service.list('user-1');

      expect(mockList).toHaveBeenCalledWith('user-1');
      expect(result).toEqual([mockBudget]);
    });
  });

  describe('getByMonth', () => {
    it('returns the budget when it exists', async () => {
      mockFindByUserMonth.mockResolvedValue(mockBudget);

      const result = await service.getByMonth('user-1', '2026-02');

      expect(result).toEqual(mockBudget);
    });

    it('throws NotFoundError when the budget is missing', async () => {
      mockFindByUserMonth.mockResolvedValue(null);

      await expect(service.getByMonth('user-1', '2026-02')).rejects.toThrow(NotFoundError);
    });
  });

  describe('set', () => {
    it('delegates upsert to the repository', async () => {
      mockUpsert.mockResolvedValue(mockBudget);
      const data = { amount: 500, month: '2026-02' };

      const result = await service.set('user-1', data);

      expect(mockUpsert).toHaveBeenCalledWith('user-1', data);
      expect(result).toEqual(mockBudget);
    });
  });

  describe('delete', () => {
    it('throws NotFoundError and does not delete when the budget is missing', async () => {
      mockFindByUserMonth.mockResolvedValue(null);

      await expect(service.delete('user-1', '2026-02')).rejects.toThrow(NotFoundError);
      expect(mockDelete).not.toHaveBeenCalled();
    });

    it('deletes when the budget exists', async () => {
      mockFindByUserMonth.mockResolvedValue(mockBudget);
      mockDelete.mockResolvedValue(mockBudget);

      const result = await service.delete('user-1', '2026-02');

      expect(mockDelete).toHaveBeenCalledWith('user-1', '2026-02');
      expect(result).toEqual(mockBudget);
    });
  });

  describe('spendMultiplier', () => {
    it('returns 1.5 when ratio is exactly 0.50', () => {
      expect(spendMultiplier(0.5)).toBe(1.5);
    });

    it('returns 1.5 when ratio is below 0.50', () => {
      expect(spendMultiplier(0.3)).toBe(1.5);
    });

    it('returns 1.2 when ratio is exactly 0.80', () => {
      expect(spendMultiplier(0.8)).toBe(1.2);
    });

    it('returns 1.2 when ratio is between 0.51 and 0.79', () => {
      expect(spendMultiplier(0.6)).toBe(1.2);
    });

    it('returns 1.0 when ratio is exactly 1.00', () => {
      expect(spendMultiplier(1.0)).toBe(1.0);
    });

    it('returns 1.0 when ratio is between 0.81 and 0.99', () => {
      expect(spendMultiplier(0.9)).toBe(1.0);
    });

    it('returns 0.5 when ratio is exactly 1.20', () => {
      expect(spendMultiplier(1.2)).toBe(0.5);
    });

    it('returns 0.5 when ratio is between 1.01 and 1.19', () => {
      expect(spendMultiplier(1.1)).toBe(0.5);
    });

    it('returns 0.2 when ratio is above 1.20', () => {
      expect(spendMultiplier(1.5)).toBe(0.2);
    });
  });

  describe('honestyMultiplier', () => {
    it('returns 1.2 when ratio is exactly 0.80', () => {
      expect(honestyMultiplier(0.8)).toBe(1.2);
    });

    it('returns 1.2 when ratio is above 0.80', () => {
      expect(honestyMultiplier(1.0)).toBe(1.2);
    });

    it('returns 1.0 when ratio is exactly 0.50', () => {
      expect(honestyMultiplier(0.5)).toBe(1.0);
    });

    it('returns 1.0 when ratio is between 0.50 and 0.79', () => {
      expect(honestyMultiplier(0.65)).toBe(1.0);
    });

    it('returns 0.7 when ratio is exactly 0.30', () => {
      expect(honestyMultiplier(0.3)).toBe(0.7);
    });

    it('returns 0.7 when ratio is between 0.30 and 0.49', () => {
      expect(honestyMultiplier(0.4)).toBe(0.7);
    });

    it('returns 0.4 when ratio is below 0.30', () => {
      expect(honestyMultiplier(0.1)).toBe(0.4);
    });
  });

  describe('computeSummary', () => {
    it('returns null when budget does not exist', async () => {
      mockFindByUserMonth.mockResolvedValue(null);

      const result = await service.computeSummary('user-1', '2020-01');

      expect(result).toBeNull();
      expect(mockAggregateMonth).not.toHaveBeenCalled();
    });

    it('whitepaper example: budget 10000, spent 7500, activeDays 20 / daysInPeriod 30 → 12000', async () => {
      mockFindByUserMonth.mockResolvedValue({ ...mockBudget, amount: '10000', month: '2020-04' });
      mockAggregateMonth.mockResolvedValue({ spent: 7500, activeDays: 20 });

      const result = await service.computeSummary('user-1', '2020-04');

      expect(result).not.toBeNull();
      expect(result!.budget).toBe(10000);
      expect(result!.spent).toBe(7500);
      expect(result!.activeDays).toBe(20);
      expect(result!.daysInPeriod).toBe(30);
      expect(result!.spendMultiplier).toBe(1.2);
      expect(result!.honestyMultiplier).toBe(1.0);
      expect(result!.monthlyPoints).toBe(12000);
      expect(result!.isFinal).toBe(true);
    });

    it('rounds monthlyPoints when result is non-integer', async () => {
      mockFindByUserMonth.mockResolvedValue({ ...mockBudget, amount: '333', month: '2020-01' });
      mockAggregateMonth.mockResolvedValue({ spent: 333, activeDays: 31 });

      const result = await service.computeSummary('user-1', '2020-01');

      expect(result).not.toBeNull();
      expect(Number.isInteger(result!.monthlyPoints)).toBe(true);
    });

    it('past month is isFinal true with full days in period', async () => {
      mockFindByUserMonth.mockResolvedValue({ ...mockBudget, amount: '500', month: '2020-01' });
      mockAggregateMonth.mockResolvedValue({ spent: null, activeDays: 0 });

      const result = await service.computeSummary('user-1', '2020-01');

      expect(result!.isFinal).toBe(true);
      expect(result!.daysInPeriod).toBe(31);
    });

    it('calls only findByUserMonth and aggregateMonth — no other repo methods', async () => {
      mockFindByUserMonth.mockResolvedValue({ ...mockBudget, amount: '500', month: '2020-01' });
      mockAggregateMonth.mockResolvedValue({ spent: null, activeDays: 0 });

      await service.computeSummary('user-1', '2020-01');

      expect(mockFindByUserMonth).toHaveBeenCalledWith('user-1', '2020-01');
      expect(mockAggregateMonth).toHaveBeenCalledWith('user-1', '2020-01');
      expect(mockList).not.toHaveBeenCalled();
      expect(mockUpsert).not.toHaveBeenCalled();
      expect(mockDelete).not.toHaveBeenCalled();
      expect(mockSettleMonthAtomic).not.toHaveBeenCalled();
      expect(mockGetPoints).not.toHaveBeenCalled();
    });

    it('handles null spent (no expenses) as 0', async () => {
      mockFindByUserMonth.mockResolvedValue({ ...mockBudget, amount: '1000', month: '2020-03' });
      mockAggregateMonth.mockResolvedValue({ spent: null, activeDays: 0 });

      const result = await service.computeSummary('user-1', '2020-03');

      expect(result!.spent).toBe(0);
      expect(result!.spendMultiplier).toBe(1.5);
    });
  });

  describe('settleCompletedMonths', () => {
    const pastMonth1 = '2020-01';
    const pastMonth2 = '2020-02';

    const pastBudget1 = { ...mockBudget, month: pastMonth1 };
    const pastBudget2 = { ...mockBudget, amount: '800.00', month: pastMonth2 };

    beforeEach(() => {
      mockGetPoints.mockResolvedValue({ points: 1000 });
    });

    it('settles only completed (month < current) unsettled months', async () => {
      const currentMonth = new Date().toISOString().slice(0, 7);
      const currentBudget = { ...mockBudget, month: currentMonth };

      mockList.mockResolvedValue([pastBudget1, currentBudget]);
      mockFindSettledMonths.mockResolvedValue(new Set<string>());
      mockFindByUserMonth.mockResolvedValue({ ...mockBudget, amount: '500', month: pastMonth1 });
      mockAggregateMonth.mockResolvedValue({ spent: 250, activeDays: 20 });
      mockSettleMonthAtomic.mockResolvedValue(true);

      const result = await service.settleCompletedMonths('user-1');

      expect(mockSettleMonthAtomic).toHaveBeenCalledTimes(1);
      expect(mockSettleMonthAtomic).toHaveBeenCalledWith('user-1', pastMonth1, expect.any(Number));
      expect(result.settled).toHaveLength(1);
      expect(result.settled[0].month).toBe(pastMonth1);
      expect(result.newBalance).toBe(1000);
    });

    it('skips already-settled months', async () => {
      mockList.mockResolvedValue([pastBudget1, pastBudget2]);
      mockFindSettledMonths.mockResolvedValue(new Set([pastMonth1, pastMonth2]));

      const result = await service.settleCompletedMonths('user-1');

      expect(mockSettleMonthAtomic).not.toHaveBeenCalled();
      expect(result.settled).toHaveLength(0);
      expect(result.newBalance).toBe(1000);
    });

    it('skips months where settleMonthAtomic returns false (concurrent race)', async () => {
      mockList.mockResolvedValue([pastBudget1]);
      mockFindSettledMonths.mockResolvedValue(new Set<string>());
      mockFindByUserMonth.mockResolvedValue({ ...mockBudget, amount: '500', month: pastMonth1 });
      mockAggregateMonth.mockResolvedValue({ spent: 250, activeDays: 20 });
      mockSettleMonthAtomic.mockResolvedValue(false);

      const result = await service.settleCompletedMonths('user-1');

      expect(result.settled).toHaveLength(0);
      expect(result.newBalance).toBe(1000);
    });

    it('skips months where computeSummary returns null (no budget record)', async () => {
      mockList.mockResolvedValue([pastBudget1]);
      mockFindSettledMonths.mockResolvedValue(new Set<string>());
      mockFindByUserMonth.mockResolvedValue(null);

      const result = await service.settleCompletedMonths('user-1');

      expect(mockSettleMonthAtomic).not.toHaveBeenCalled();
      expect(result.settled).toHaveLength(0);
    });

    it('settles multiple unsettled past months and sums them', async () => {
      mockList.mockResolvedValue([pastBudget1, pastBudget2]);
      mockFindSettledMonths.mockResolvedValue(new Set<string>());
      mockFindByUserMonth
        .mockResolvedValueOnce({ ...mockBudget, amount: '500', month: pastMonth1 })
        .mockResolvedValueOnce({ ...mockBudget, amount: '800', month: pastMonth2 });
      mockAggregateMonth.mockResolvedValue({ spent: 400, activeDays: 20 });
      mockSettleMonthAtomic.mockResolvedValue(true);
      mockGetPoints.mockResolvedValue({ points: 2000 });

      const result = await service.settleCompletedMonths('user-1');

      expect(mockSettleMonthAtomic).toHaveBeenCalledTimes(2);
      expect(result.settled).toHaveLength(2);
      expect(result.newBalance).toBe(2000);
    });

    it('computeSummary never writes — settleMonthAtomic not called from it', async () => {
      mockFindByUserMonth.mockResolvedValue({ ...mockBudget, amount: '500', month: '2020-01' });
      mockAggregateMonth.mockResolvedValue({ spent: 250, activeDays: 20 });

      await service.computeSummary('user-1', '2020-01');

      expect(mockSettleMonthAtomic).not.toHaveBeenCalled();
      expect(mockGetPoints).not.toHaveBeenCalled();
    });
  });
});
