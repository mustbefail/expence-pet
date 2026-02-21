import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { PrismaClient } from '../../../../generated/prisma/client';
import { ConflictError } from '../../../shared/errors';
import { UserService } from '../user.service';

vi.mock('argon2', () => ({
  default: {
    hash: vi.fn().mockResolvedValue('hashed_password'),
  },
}));

const mockFindUnique = vi.fn();
const mockCreate = vi.fn();
const mockFindMany = vi.fn();
const mockCreateMany = vi.fn();
const mockTransaction = vi.fn();

const mockPrisma = {
  user: {
    findUnique: mockFindUnique,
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

describe('UserService', () => {
  let service: UserService;

  beforeEach(() => {
    vi.clearAllMocks();
    service = new UserService(mockPrisma);

    mockTransaction.mockImplementation(async (fn: (tx: unknown) => Promise<unknown>) => {
      const tx = {
        user: { create: mockCreate },
        defaultCategory: { findMany: mockFindMany },
        category: { createMany: mockCreateMany },
      };
      return fn(tx);
    });
  });

  describe('create', () => {
    it('creates user and seeds default categories', async () => {
      mockFindUnique.mockResolvedValue(null);
      mockCreate.mockResolvedValue(mockUser);
      mockFindMany.mockResolvedValue([
        { id: 1, title: 'Food' },
        { id: 2, title: 'Transport' },
      ]);
      mockCreateMany.mockResolvedValue({ count: 2 });

      const result = await service.create('test@example.com', 'password123');

      expect(result).toEqual(mockUser);
      expect(mockCreate).toHaveBeenCalledWith({
        data: { email: 'test@example.com', passwordHash: 'hashed_password' },
      });
      expect(mockCreateMany).toHaveBeenCalledWith({
        data: [
          { title: 'Food', userId: 'user-123' },
          { title: 'Transport', userId: 'user-123' },
        ],
      });
    });

    it('throws ConflictError if user already exists', async () => {
      mockFindUnique.mockResolvedValue(mockUser);

      await expect(service.create('test@example.com', 'password123')).rejects.toThrow(
        ConflictError,
      );
      expect(mockTransaction).not.toHaveBeenCalled();
    });
  });
});
