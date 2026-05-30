import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { PrismaClient } from '@/prisma/client';
import { NotFoundError } from '@/shared/errors';
import { ExpensesService } from '../expenses.service';

const mockCategoryFindFirst = vi.fn();
const mockExpenseFindFirst = vi.fn();
const mockExpenseFindMany = vi.fn();
const mockExpenseCount = vi.fn();
const mockExpenseCreate = vi.fn();
const mockExpenseUpdate = vi.fn();
const mockExpenseDelete = vi.fn();

const mockPrisma = {
  category: { findFirst: mockCategoryFindFirst },
  expense: {
    findFirst: mockExpenseFindFirst,
    findMany: mockExpenseFindMany,
    count: mockExpenseCount,
    create: mockExpenseCreate,
    update: mockExpenseUpdate,
    delete: mockExpenseDelete,
  },
} as unknown as PrismaClient;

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
    service = new ExpensesService(mockPrisma);
  });

  describe('list', () => {
    it('returns paginated expenses', async () => {
      mockExpenseFindMany.mockResolvedValue([mockExpense]);
      mockExpenseCount.mockResolvedValue(1);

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
      mockExpenseFindMany.mockResolvedValue([]);
      mockExpenseCount.mockResolvedValue(0);

      await service.list('user-123', { month: '2026-02', page: 1, limit: 20 });

      expect(mockExpenseFindMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            date: expect.objectContaining({ gte: expect.any(Date), lt: expect.any(Date) }),
          }),
        }),
      );
    });

    it('filters by categoriesId', async () => {
      mockExpenseFindMany.mockResolvedValue([]);
      mockExpenseCount.mockResolvedValue(0);

      await service.list('user-123', { categoriesId: [1, 2], page: 1, limit: 20 });

      expect(mockExpenseFindMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({ categoryId: { in: [1, 2] } }),
        }),
      );
    });

    it('does not apply date filter if month not provided', async () => {
      mockExpenseFindMany.mockResolvedValue([]);
      mockExpenseCount.mockResolvedValue(0);

      await service.list('user-123', { page: 1, limit: 20 });

      expect(mockExpenseFindMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { userId: 'user-123' },
        }),
      );
    });
  });

  describe('getById', () => {
    it('returns expense belonging to user', async () => {
      mockExpenseFindFirst.mockResolvedValue(mockExpense);

      const result = await service.getById('user-123', 'exp-123');

      expect(result).toEqual(mockExpense);
      expect(mockExpenseFindFirst).toHaveBeenCalledWith(
        expect.objectContaining({ where: { id: 'exp-123', userId: 'user-123' } }),
      );
    });

    it('throws NotFoundError if expense does not exist', async () => {
      mockExpenseFindFirst.mockResolvedValue(null);

      await expect(service.getById('user-123', 'exp-123')).rejects.toThrow(NotFoundError);
    });
  });

  describe('create', () => {
    it('throws NotFoundError if category not usable by user', async () => {
      mockCategoryFindFirst.mockResolvedValue(null);

      await expect(
        service.create('user-123', { categoryId: 1, amount: 100, date: '2026-02-01' }),
      ).rejects.toThrow(NotFoundError);

      expect(mockExpenseCreate).not.toHaveBeenCalled();
    });

    it('creates expense for an owned or default category', async () => {
      mockCategoryFindFirst.mockResolvedValue({ id: 1 });
      mockExpenseCreate.mockResolvedValue(mockExpense);

      const result = await service.create('user-123', {
        categoryId: 1,
        amount: 100,
        date: '2026-02-01',
      });

      expect(result).toEqual(mockExpense);
      expect(mockCategoryFindFirst).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { id: 1, OR: [{ userId: 'user-123' }, { userId: null }] },
        }),
      );
      expect(mockExpenseCreate).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            userId: 'user-123',
            date: new Date('2026-02-01'),
          }),
        }),
      );
    });
  });

  describe('update', () => {
    it('throws NotFoundError if expense does not exist', async () => {
      mockExpenseFindFirst.mockResolvedValue(null);

      await expect(service.update('user-123', 'exp-123', { amount: 200 })).rejects.toThrow(
        NotFoundError,
      );
    });

    it('throws NotFoundError if new category not usable', async () => {
      mockExpenseFindFirst.mockResolvedValue(mockExpense);
      mockCategoryFindFirst.mockResolvedValue(null);

      await expect(service.update('user-123', 'exp-123', { categoryId: 99 })).rejects.toThrow(
        NotFoundError,
      );

      expect(mockExpenseUpdate).not.toHaveBeenCalled();
    });

    it('skips category check if categoryId not provided', async () => {
      mockExpenseFindFirst.mockResolvedValue(mockExpense);
      mockExpenseUpdate.mockResolvedValue({ ...mockExpense, amount: '200.00' });

      await service.update('user-123', 'exp-123', { amount: 200 });

      expect(mockCategoryFindFirst).not.toHaveBeenCalled();
      expect(mockExpenseUpdate).toHaveBeenCalled();
    });

    it('updates with new category and returns expense', async () => {
      mockExpenseFindFirst.mockResolvedValue(mockExpense);
      mockCategoryFindFirst.mockResolvedValue({ id: 2 });
      mockExpenseUpdate.mockResolvedValue({
        ...mockExpense,
        category: { id: 2, title: 'Транспорт' },
      });

      const result = await service.update('user-123', 'exp-123', { categoryId: 2 });

      expect(result).toEqual({ ...mockExpense, category: { id: 2, title: 'Транспорт' } });
      expect(mockExpenseUpdate).toHaveBeenCalledWith(
        expect.objectContaining({ where: { id: 'exp-123' } }),
      );
    });
  });

  describe('delete', () => {
    it('throws NotFoundError if expense does not exist', async () => {
      mockExpenseFindFirst.mockResolvedValue(null);

      await expect(service.delete('user-123', 'exp-123')).rejects.toThrow(NotFoundError);
      expect(mockExpenseDelete).not.toHaveBeenCalled();
    });

    it('deletes and returns expense', async () => {
      mockExpenseFindFirst.mockResolvedValue(mockExpense);
      mockExpenseDelete.mockResolvedValue(mockExpense);

      const result = await service.delete('user-123', 'exp-123');

      expect(result).toEqual(mockExpense);
      expect(mockExpenseDelete).toHaveBeenCalledWith(
        expect.objectContaining({ where: { id: 'exp-123' } }),
      );
    });
  });
});
