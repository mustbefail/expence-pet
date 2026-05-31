import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { PrismaClient } from '@/prisma/client';
import { ExpensesRepository } from '../expenses.repository';

const mockCategoryFindFirst = vi.fn();
const mockExpenseCreate = vi.fn();

const mockPrisma = {
  category: { findFirst: mockCategoryFindFirst },
  expense: { create: mockExpenseCreate },
} as unknown as PrismaClient;

describe('ExpensesRepository', () => {
  let repository: ExpensesRepository;

  beforeEach(() => {
    vi.clearAllMocks();
    repository = new ExpensesRepository(mockPrisma);
  });

  describe('findUsableCategory', () => {
    it('matches a user-owned OR global-default category and selects only id', async () => {
      mockCategoryFindFirst.mockResolvedValue({ id: 1 });

      await repository.findUsableCategory('user-1', 1);

      expect(mockCategoryFindFirst).toHaveBeenCalledWith({
        where: { id: 1, OR: [{ userId: 'user-1' }, { userId: null }] },
        select: { id: true },
      });
    });
  });

  describe('create', () => {
    it('coerces the date to a Date, tags the userId, and creates a nested reflection', async () => {
      mockExpenseCreate.mockResolvedValue({ id: 'exp-1' });
      const dueAt = new Date('2026-02-04');

      await repository.create('user-1', { categoryId: 1, amount: 100, date: '2026-02-01' }, dueAt);

      expect(mockExpenseCreate).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            userId: 'user-1',
            date: new Date('2026-02-01'),
            reflection: { create: { dueAt } },
          }),
        }),
      );
    });
  });
});
