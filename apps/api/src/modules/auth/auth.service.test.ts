import argon2 from 'argon2';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { PrismaClient } from '../../../generated/prisma/client';
import { ConflictError, UnauthorizedError } from '../../shared/errors';
import { AuthService } from './auth.service';

vi.mock('../../config/env', () => ({
  env: {
    JWT_SECRET: 'test-secret-that-is-at-least-32-chars-long!!',
    JWT_REFRESH_SECRET: 'test-refresh-secret-at-least-32-chars-long!!',
  },
}));

vi.mock('argon2', () => ({
  default: {
    hash: vi.fn().mockResolvedValue('hashed_password'),
    verify: vi.fn().mockResolvedValue(true),
  },
}));

const mockFindUnique = vi.fn();
const mockCreate = vi.fn();

const mockPrisma = {
  user: {
    findUnique: mockFindUnique,
    create: mockCreate,
  },
} as unknown as PrismaClient;

const mockUser = {
  id: 'user-123',
  email: 'test@example.com',
  passwordHash: 'hashed_password',
  name: '',
  createdAt: new Date(),
  updatedAt: new Date(),
};

describe('AuthService', () => {
  let service: AuthService;

  beforeEach(() => {
    vi.clearAllMocks();
    service = new AuthService(mockPrisma);
  });

  describe('register', () => {
    it('return tokens if user does not exist', async () => {
      mockFindUnique.mockResolvedValue(null);
      mockCreate.mockResolvedValue(mockUser);

      const result = await service.register('test@example.com', 'password123');

      expect(result).toHaveProperty('accessToken');
      expect(result).toHaveProperty('refreshToken');
      expect(mockCreate).toHaveBeenCalledOnce();
    });

    it('throws ConflictError if user already exists', async () => {
      mockFindUnique.mockResolvedValue(mockUser);

      await expect(service.register('test@example.com', 'password123')).rejects.toThrow(
        ConflictError,
      );
      expect(mockCreate).not.toHaveBeenCalled();
    });
  });

  describe('login', () => {
    it('return tokens with valid credentials', async () => {
      mockFindUnique.mockResolvedValue(mockUser);

      const result = await service.login('test@example.com', 'password123');

      expect(result).toHaveProperty('accessToken');
      expect(result).toHaveProperty('refreshToken');
    });

    it('throws UnauthorizedError if user not found', async () => {
      mockFindUnique.mockResolvedValue(null);

      await expect(service.login('unknown@example.com', 'password123')).rejects.toThrow(
        UnauthorizedError,
      );
    });
    it('throws UnauthorizedError if password is invalid', async () => {
      mockFindUnique.mockResolvedValue(mockUser);
      vi.mocked(argon2.verify).mockResolvedValue(false);

      await expect(service.login('test@example.com', 'hashed_password')).rejects.toThrow(
        UnauthorizedError,
      );
    });
  });

  describe('refresh', () => {
    it('return new accessToken with valid refreshToken', async () => {
      const validRefreshToken = service.generateToken(mockUser.id).refreshToken;
      const result = await service.refresh(validRefreshToken);

      expect(result).toHaveProperty('accessToken');
    });

    it('throws UnauthorizedError if refreshToken is invalid', async () => {
      await expect(service.refresh('invalid')).rejects.toThrow(UnauthorizedError);
    });
  });
});
