import { beforeEach, describe, expect, it, vi } from 'vitest';
import { NotFoundError } from '@/shared/errors';
import type { ExpensesRepository } from '../expenses.repository';
import { ExpensesService } from '../expenses.service';

const mockFindUsableCategory = vi.fn();
const mockFindMany = vi.fn();
const mockCount = vi.fn();
const mockFindOwned = vi.fn();
const mockCreate = vi.fn();
const mockUpdate = vi.fn();
const mockDelete = vi.fn();

const mockRepository = {
  findUsableCategory: mockFindUsableCategory,
  findMany: mockFindMany,
  count: mockCount,
  findOwned: mockFindOwned,
  create: mockCreate,
  update: mockUpdate,
  delete: mockDelete,
} as unknown as ExpensesRepository;

const mockExpense = {
  id: 'exp-123',
  amount: '100.00',
  description: 'Test',
  date: new Date('2026-02-01'),
  category: { id: 1, title: 'Їжа' },
};

describe('ExpensesService', () => {
  let service: ExpensesService;

  beforeEach(() => {
    vi.clearAllMocks();
    service = new ExpensesService(mockRepository);
  });

  describe('list', () => {
    it('returns paginated expenses', async () => {
      mockFindMany.mockResolvedValue([mockExpense]);
      mockCount.mockResolvedValue(1);

      const result = await service.list('user-123', { page: 1, limit: 20 });

      expect(result.expenses).toEqual([mockExpense]);
      expect(result.pagination).toEqual({
        page: 1,
        limit: 20,
        total: 1,
        totalPages: 1,
        hasNext: false,
        hasPrev: false,
      });
    });

    it('filters by month', async () => {
      mockFindMany.mockResolvedValue([]);
      mockCount.mockResolvedValue(0);

      await service.list('user-123', { month: '2026-02', page: 1, limit: 20 });

      expect(mockFindMany).toHaveBeenCalledWith(
        expect.objectContaining({
          date: expect.objectContaining({ gte: expect.any(Date), lt: expect.any(Date) }),
        }),
        0,
        20,
      );
    });

    it('filters by categoriesId', async () => {
      mockFindMany.mockResolvedValue([]);
      mockCount.mockResolvedValue(0);

      await service.list('user-123', { categoriesId: [1, 2], page: 1, limit: 20 });

      expect(mockFindMany).toHaveBeenCalledWith(
        expect.objectContaining({ categoryId: { in: [1, 2] } }),
        0,
        20,
      );
    });

    it('does not apply date filter if month not provided', async () => {
      mockFindMany.mockResolvedValue([]);
      mockCount.mockResolvedValue(0);

      await service.list('user-123', { page: 1, limit: 20 });

      expect(mockFindMany).toHaveBeenCalledWith({ userId: 'user-123' }, 0, 20);
    });
  });

  describe('getById', () => {
    it('returns expense belonging to user', async () => {
      mockFindOwned.mockResolvedValue(mockExpense);

      const result = await service.getById('user-123', 'exp-123');

      expect(result).toEqual(mockExpense);
      expect(mockFindOwned).toHaveBeenCalledWith('user-123', 'exp-123');
    });

    it('throws NotFoundError if expense does not exist', async () => {
      mockFindOwned.mockResolvedValue(null);

      await expect(service.getById('user-123', 'exp-123')).rejects.toThrow(NotFoundError);
    });
  });

  describe('create', () => {
    it('throws NotFoundError if category not usable by user', async () => {
      mockFindUsableCategory.mockResolvedValue(null);

      await expect(
        service.create('user-123', { categoryId: 1, amount: 100, date: '2026-02-01' }),
      ).rejects.toThrow(NotFoundError);

      expect(mockCreate).not.toHaveBeenCalled();
    });

    it('creates expense for an owned or default category', async () => {
      mockFindUsableCategory.mockResolvedValue({ id: 1 });
      mockCreate.mockResolvedValue(mockExpense);
      const data = { categoryId: 1, amount: 100, date: '2026-02-01' };

      const result = await service.create('user-123', data);

      expect(result).toEqual(mockExpense);
      expect(mockFindUsableCategory).toHaveBeenCalledWith('user-123', 1);
      expect(mockCreate).toHaveBeenCalledWith('user-123', data, expect.any(Date));
    });
  });

  describe('update', () => {
    it('throws NotFoundError if expense does not exist', async () => {
      mockFindOwned.mockResolvedValue(null);

      await expect(service.update('user-123', 'exp-123', { amount: 200 })).rejects.toThrow(
        NotFoundError,
      );
    });

    it('throws NotFoundError if new category not usable', async () => {
      mockFindOwned.mockResolvedValue(mockExpense);
      mockFindUsableCategory.mockResolvedValue(null);

      await expect(service.update('user-123', 'exp-123', { categoryId: 99 })).rejects.toThrow(
        NotFoundError,
      );

      expect(mockUpdate).not.toHaveBeenCalled();
    });

    it('skips category check if categoryId not provided', async () => {
      mockFindOwned.mockResolvedValue(mockExpense);
      mockUpdate.mockResolvedValue({ ...mockExpense, amount: '200.00' });

      await service.update('user-123', 'exp-123', { amount: 200 });

      expect(mockFindUsableCategory).not.toHaveBeenCalled();
      expect(mockUpdate).toHaveBeenCalled();
    });

    it('updates with new category and returns expense', async () => {
      mockFindOwned.mockResolvedValue(mockExpense);
      mockFindUsableCategory.mockResolvedValue({ id: 2 });
      mockUpdate.mockResolvedValue({ ...mockExpense, category: { id: 2, title: 'Транспорт' } });

      const result = await service.update('user-123', 'exp-123', { categoryId: 2 });

      expect(result).toEqual({ ...mockExpense, category: { id: 2, title: 'Транспорт' } });
      expect(mockUpdate).toHaveBeenCalledWith('exp-123', { categoryId: 2 }, undefined);
    });

    it('passes computed dueAt when date is updated', async () => {
      mockFindOwned.mockResolvedValue(mockExpense);
      mockUpdate.mockResolvedValue(mockExpense);

      await service.update('user-123', 'exp-123', { date: '2026-03-01' });

      expect(mockUpdate).toHaveBeenCalledWith('exp-123', { date: '2026-03-01' }, expect.any(Date));
    });

    it('passes undefined dueAt when date is not updated', async () => {
      mockFindOwned.mockResolvedValue(mockExpense);
      mockFindUsableCategory.mockResolvedValue({ id: 2 });
      mockUpdate.mockResolvedValue(mockExpense);

      await service.update('user-123', 'exp-123', { categoryId: 2 });

      expect(mockUpdate).toHaveBeenCalledWith('exp-123', { categoryId: 2 }, undefined);
    });
  });

  describe('delete', () => {
    it('throws NotFoundError if expense does not exist', async () => {
      mockFindOwned.mockResolvedValue(null);

      await expect(service.delete('user-123', 'exp-123')).rejects.toThrow(NotFoundError);
      expect(mockDelete).not.toHaveBeenCalled();
    });

    it('deletes and returns expense', async () => {
      mockFindOwned.mockResolvedValue(mockExpense);
      mockDelete.mockResolvedValue(mockExpense);

      const result = await service.delete('user-123', 'exp-123');

      expect(result).toEqual(mockExpense);
      expect(mockDelete).toHaveBeenCalledWith('exp-123');
    });
  });
});
