import { beforeEach, describe, expect, it, vi } from 'vitest';
import { BadRequestError, NotFoundError } from '@/shared/errors';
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

const currentMonth = new Date().toISOString().slice(0, 7);
const currentDateStr = `${currentMonth}-15`;
const pastDateStr = '2020-01-15';

const mockExpense = {
  id: 'exp-123',
  amount: '100.00',
  description: 'Test',
  date: new Date(`${currentDateStr}T00:00:00.000Z`),
  category: { id: 1, title: 'Їжа' },
};

const pastMockExpense = {
  ...mockExpense,
  date: new Date(`${pastDateStr}T00:00:00.000Z`),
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

      await service.list('user-123', { month: currentMonth, page: 1, limit: 20 });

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
    it('throws BadRequestError if date is in a past month', async () => {
      await expect(
        service.create('user-123', { categoryId: 1, amount: 100, date: pastDateStr }),
      ).rejects.toThrow(BadRequestError);

      expect(mockFindUsableCategory).not.toHaveBeenCalled();
      expect(mockCreate).not.toHaveBeenCalled();
    });

    it('throws NotFoundError if category not usable by user', async () => {
      mockFindUsableCategory.mockResolvedValue(null);

      await expect(
        service.create('user-123', { categoryId: 1, amount: 100, date: currentDateStr }),
      ).rejects.toThrow(NotFoundError);

      expect(mockCreate).not.toHaveBeenCalled();
    });

    it('creates expense for an owned or default category in current month', async () => {
      mockFindUsableCategory.mockResolvedValue({ id: 1 });
      mockCreate.mockResolvedValue(mockExpense);
      const data = { categoryId: 1, amount: 100, date: currentDateStr };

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

    it('passes computed dueAt when date is updated to current month', async () => {
      mockFindOwned.mockResolvedValue(mockExpense);
      mockUpdate.mockResolvedValue(mockExpense);

      const newDate = `${currentMonth}-20`;
      await service.update('user-123', 'exp-123', { date: newDate });

      expect(mockUpdate).toHaveBeenCalledWith('exp-123', { date: newDate }, expect.any(Date));
    });

    it('passes undefined dueAt when date is not updated', async () => {
      mockFindOwned.mockResolvedValue(mockExpense);
      mockFindUsableCategory.mockResolvedValue({ id: 2 });
      mockUpdate.mockResolvedValue(mockExpense);

      await service.update('user-123', 'exp-123', { categoryId: 2 });

      expect(mockUpdate).toHaveBeenCalledWith('exp-123', { categoryId: 2 }, undefined);
    });

    it('throws BadRequestError when moving date into a past month', async () => {
      mockFindOwned.mockResolvedValue(mockExpense);

      await expect(service.update('user-123', 'exp-123', { date: pastDateStr })).rejects.toThrow(
        BadRequestError,
      );

      expect(mockUpdate).not.toHaveBeenCalled();
    });

    it('throws BadRequestError when moving date within a past month (different day)', async () => {
      mockFindOwned.mockResolvedValue(pastMockExpense);

      await expect(service.update('user-123', 'exp-123', { date: '2020-01-20' })).rejects.toThrow(
        BadRequestError,
      );

      expect(mockUpdate).not.toHaveBeenCalled();
    });

    it('allows amount-only edit of an existing past expense (no date change)', async () => {
      mockFindOwned.mockResolvedValue(pastMockExpense);
      mockUpdate.mockResolvedValue({ ...pastMockExpense, amount: '200.00' });

      await service.update('user-123', 'exp-123', { amount: 200 });

      expect(mockUpdate).toHaveBeenCalled();
    });

    it('allows re-sending the identical date for a past expense', async () => {
      mockFindOwned.mockResolvedValue(pastMockExpense);
      mockUpdate.mockResolvedValue(pastMockExpense);

      await service.update('user-123', 'exp-123', { date: pastDateStr });

      expect(mockUpdate).toHaveBeenCalledWith('exp-123', { date: pastDateStr }, expect.any(Date));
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
