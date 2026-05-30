import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { PrismaClient } from '@/prisma/client';
import { UserRepository } from '../user.repository';

const mockUserFindUnique = vi.fn();
const mockUserCreate = vi.fn();
const mockUserUpdate = vi.fn();
const mockUserDelete = vi.fn();
const mockExpenseDeleteMany = vi.fn();
const mockCategoryDeleteMany = vi.fn();
const mockTransaction = vi.fn();

const mockPrisma = {
  user: {
    findUnique: mockUserFindUnique,
    create: mockUserCreate,
    update: mockUserUpdate,
    delete: mockUserDelete,
  },
  $transaction: mockTransaction,
} as unknown as PrismaClient;

describe('UserRepository', () => {
  let repository: UserRepository;

  beforeEach(() => {
    vi.clearAllMocks();
    repository = new UserRepository(mockPrisma);
    mockUserFindUnique.mockResolvedValue(null);
    mockUserCreate.mockResolvedValue({ id: 'user-1' });
    mockUserUpdate.mockResolvedValue({ id: 'user-1' });
  });

  describe('passwordHash quarantine', () => {
    it('findByEmailForAuth is the only read that selects passwordHash', async () => {
      await repository.findByEmailForAuth('a@b.com');

      expect(mockUserFindUnique).toHaveBeenCalledWith({
        where: { email: 'a@b.com' },
        select: { id: true, passwordHash: true },
      });
    });

    it('create selects only id and never returns passwordHash', async () => {
      await repository.create('a@b.com', 'hash');

      const arg = mockUserCreate.mock.calls[0][0];
      expect(arg.select).toEqual({ id: true });
      expect(arg.select).not.toHaveProperty('passwordHash');
    });

    it('existsByEmail selects only id', async () => {
      await repository.existsByEmail('a@b.com');

      expect(mockUserFindUnique).toHaveBeenCalledWith({
        where: { email: 'a@b.com' },
        select: { id: true },
      });
    });

    it('findByIdSafe and update use a safe select that excludes passwordHash', async () => {
      await repository.findByIdSafe('user-1');
      await repository.update('user-1', { name: 'John' });

      const findSelect = mockUserFindUnique.mock.calls[0][0].select;
      const updateSelect = mockUserUpdate.mock.calls[0][0].select;
      expect(findSelect).not.toHaveProperty('passwordHash');
      expect(updateSelect).not.toHaveProperty('passwordHash');
      expect(findSelect).toEqual(updateSelect);
    });
  });

  describe('deleteWithOwnedData', () => {
    it('deletes expenses, then categories, then the user inside one transaction', async () => {
      const order: string[] = [];
      mockExpenseDeleteMany.mockImplementation(async () => {
        order.push('expenses');
        return { count: 0 };
      });
      mockCategoryDeleteMany.mockImplementation(async () => {
        order.push('categories');
        return { count: 0 };
      });
      mockUserDelete.mockImplementation(async () => {
        order.push('user');
        return { id: 'user-1' };
      });
      mockTransaction.mockImplementation(async (fn: (tx: unknown) => Promise<unknown>) =>
        fn({
          expense: { deleteMany: mockExpenseDeleteMany },
          category: { deleteMany: mockCategoryDeleteMany },
          user: { delete: mockUserDelete },
        }),
      );

      await repository.deleteWithOwnedData('user-1');

      expect(mockTransaction).toHaveBeenCalledTimes(1);
      expect(order).toEqual(['expenses', 'categories', 'user']);
    });
  });
});
