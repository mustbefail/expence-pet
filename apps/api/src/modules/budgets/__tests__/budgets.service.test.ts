import { beforeEach, describe, expect, it, vi } from 'vitest';
import { NotFoundError } from '@/shared/errors';
import type { BudgetsRepository } from '../budgets.repository';
import { BudgetsService } from '../budgets.service';

const mockList = vi.fn();
const mockFindByUserMonth = vi.fn();
const mockUpsert = vi.fn();
const mockDelete = vi.fn();

const mockRepository = {
  list: mockList,
  findByUserMonth: mockFindByUserMonth,
  upsert: mockUpsert,
  delete: mockDelete,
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
});
