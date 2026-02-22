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
const mockUserFindMany = vi.fn();
const mockCategoryFindMany = vi.fn();
const mockUserCategoryCreateMany = vi.fn();
const mockTransaction = vi.fn();

const mockPrisma = {
  user: {
    findUnique: mockUserFindUnique,
    update: mockUserUpdate,
    delete: mockUserDelete,
    findMany: mockUserFindMany,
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
        user: { create: mockUserCreate },
        category: { findMany: mockCategoryFindMany },
        userCategory: { createMany: mockUserCategoryCreateMany },
      };
      return fn(tx);
    });
  });

  describe('create', () => {
    it('creates user, links default categories, returns user.id', async () => {
      mockUserFindUnique.mockResolvedValue(null);
      mockUserCreate.mockResolvedValue(mockUser);
      mockCategoryFindMany.mockResolvedValue([
        { id: 1, title: 'Інше', isDefault: true, isBase: true },
        { id: 2, title: 'Їжа', isDefault: true, isBase: false },
      ]);
      mockUserCategoryCreateMany.mockResolvedValue({ count: 2 });

      const result = await service.create('test@example.com', 'password123');

      expect(result).toBe('user-123');
      expect(mockUserCreate).toHaveBeenCalledWith({
        data: { email: 'test@example.com', passwordHash: 'hashed_password' },
      });
      expect(mockCategoryFindMany).toHaveBeenCalledWith({ where: { isDefault: true } });
      expect(mockUserCategoryCreateMany).toHaveBeenCalledWith({
        data: [
          { userId: 'user-123', categoryId: 1 },
          { userId: 'user-123', categoryId: 2 },
        ],
      });
    });

    it('throws ConflictError if email already exists', async () => {
      mockUserFindUnique.mockResolvedValue(mockUser);

      await expect(service.create('test@example.com', 'password123')).rejects.toThrow(
        ConflictError,
      );
      expect(mockTransaction).not.toHaveBeenCalled();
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
    it('deletes user and returns result', async () => {
      mockUserDelete.mockResolvedValue(mockUser);

      const result = await service.delete('user-123');

      expect(result).toEqual(mockUser);
      expect(mockUserDelete).toHaveBeenCalledWith({ where: { id: 'user-123' } });
    });
  });

  describe('getAll', () => {
    it('returns all users with safe fields', async () => {
      mockUserFindMany.mockResolvedValue([safeUser]);

      const result = await service.getAll();

      expect(result).toEqual([safeUser]);
      expect(mockUserFindMany).toHaveBeenCalledWith({
        select: expect.objectContaining({ id: true, email: true }),
      });
    });

    it('returns empty array if no users', async () => {
      mockUserFindMany.mockResolvedValue([]);

      const result = await service.getAll();

      expect(result).toEqual([]);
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
