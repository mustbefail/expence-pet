import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { PrismaClient } from '@/prisma/client';
import { ConflictError, NotFoundError } from '@/shared/errors';
import { UserService } from '../user.service';

vi.mock('argon2', () => ({
  default: {
    hash: vi.fn().mockResolvedValue('hashed_password'),
  },
}));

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

const mockUser = {
  id: 'user-123',
  email: 'test@example.com',
  passwordHash: 'hashed_password',
  name: '',
  createdAt: new Date(),
  updatedAt: new Date(),
};

const safeUser = {
  id: 'user-123',
  name: '',
  email: 'test@example.com',
  currency: 'UAH',
  dob: null,
  gender: null,
};

describe('UserService', () => {
  let service: UserService;

  beforeEach(() => {
    vi.clearAllMocks();
    service = new UserService(mockPrisma);

    mockTransaction.mockImplementation(async (fn: (tx: unknown) => Promise<unknown>) => {
      const tx = {
        expense: { deleteMany: mockExpenseDeleteMany },
        category: { deleteMany: mockCategoryDeleteMany },
        user: { delete: mockUserDelete },
      };
      return fn(tx);
    });
  });

  describe('create', () => {
    it('creates user and returns user.id without linking categories', async () => {
      mockUserFindUnique.mockResolvedValue(null);
      mockUserCreate.mockResolvedValue(mockUser);

      const result = await service.create('test@example.com', 'password123');

      expect(result).toBe('user-123');
      expect(mockUserCreate).toHaveBeenCalledWith({
        data: { email: 'test@example.com', passwordHash: 'hashed_password' },
      });
      // No default-category linking anymore — defaults are global (userId = null).
      expect(mockTransaction).not.toHaveBeenCalled();
    });

    it('throws ConflictError if email already exists', async () => {
      mockUserFindUnique.mockResolvedValue(mockUser);

      await expect(service.create('test@example.com', 'password123')).rejects.toThrow(
        ConflictError,
      );
      expect(mockUserCreate).not.toHaveBeenCalled();
    });
  });

  describe('update', () => {
    it('returns updated user with safe fields', async () => {
      mockUserUpdate.mockResolvedValue(safeUser);

      const result = await service.update('user-123', { name: 'John' });

      expect(result).toEqual(safeUser);
      expect(mockUserUpdate).toHaveBeenCalledWith({
        where: { id: 'user-123' },
        data: { name: 'John' },
        select: expect.objectContaining({ id: true, email: true }),
      });
    });

    it('propagates error if prisma throws', async () => {
      mockUserUpdate.mockRejectedValue(new Error('DB error'));

      await expect(service.update('user-123', { name: 'John' })).rejects.toThrow('DB error');
    });
  });

  describe('delete', () => {
    it('deletes the user expenses, then owned categories, then the user (ordered)', async () => {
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
        return mockUser;
      });

      const result = await service.delete('user-123');

      expect(result).toEqual(mockUser);
      expect(order).toEqual(['expenses', 'categories', 'user']);
      expect(mockExpenseDeleteMany).toHaveBeenCalledWith({ where: { userId: 'user-123' } });
      expect(mockCategoryDeleteMany).toHaveBeenCalledWith({ where: { userId: 'user-123' } });
      expect(mockUserDelete).toHaveBeenCalledWith({ where: { id: 'user-123' } });
    });
  });

  describe('getById', () => {
    it('returns user by id', async () => {
      mockUserFindUnique.mockResolvedValue(safeUser);

      const result = await service.getById('user-123');

      expect(result).toEqual(safeUser);
    });

    it('throws NotFoundError if user does not exist', async () => {
      mockUserFindUnique.mockResolvedValue(null);

      await expect(service.getById('user-123')).rejects.toThrow(NotFoundError);
    });
  });
});
