import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ConflictError, NotFoundError } from '@/shared/errors';
import type { UserRepository } from '../user.repository';
import { UserService } from '../user.service';

vi.mock('argon2', () => ({
  default: {
    hash: vi.fn().mockResolvedValue('hashed_password'),
  },
}));

const mockExistsByEmail = vi.fn();
const mockCreate = vi.fn();
const mockUpdate = vi.fn();
const mockDeleteWithOwnedData = vi.fn();
const mockFindByIdSafe = vi.fn();

const mockRepository = {
  existsByEmail: mockExistsByEmail,
  create: mockCreate,
  update: mockUpdate,
  deleteWithOwnedData: mockDeleteWithOwnedData,
  findByIdSafe: mockFindByIdSafe,
} as unknown as UserRepository;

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
    service = new UserService(mockRepository);
  });

  describe('create', () => {
    it('hashes the password, creates the user and returns the id', async () => {
      mockExistsByEmail.mockResolvedValue(null);
      mockCreate.mockResolvedValue({ id: 'user-123' });

      const result = await service.create('test@example.com', 'password123');

      expect(result).toBe('user-123');
      expect(mockCreate).toHaveBeenCalledWith('test@example.com', 'hashed_password');
    });

    it('throws ConflictError if email already exists', async () => {
      mockExistsByEmail.mockResolvedValue({ id: 'user-123' });

      await expect(service.create('test@example.com', 'password123')).rejects.toThrow(
        ConflictError,
      );
      expect(mockCreate).not.toHaveBeenCalled();
    });
  });

  describe('update', () => {
    it('returns the updated safe user', async () => {
      mockUpdate.mockResolvedValue(safeUser);

      const result = await service.update('user-123', { name: 'John' });

      expect(result).toEqual(safeUser);
      expect(mockUpdate).toHaveBeenCalledWith('user-123', { name: 'John' });
    });

    it('propagates error if the repository throws', async () => {
      mockUpdate.mockRejectedValue(new Error('DB error'));

      await expect(service.update('user-123', { name: 'John' })).rejects.toThrow('DB error');
    });
  });

  describe('delete', () => {
    it('delegates to deleteWithOwnedData', async () => {
      mockDeleteWithOwnedData.mockResolvedValue({ id: 'user-123' });

      const result = await service.delete('user-123');

      expect(mockDeleteWithOwnedData).toHaveBeenCalledWith('user-123');
      expect(result).toEqual({ id: 'user-123' });
    });
  });

  describe('getById', () => {
    it('returns the user by id', async () => {
      mockFindByIdSafe.mockResolvedValue(safeUser);

      const result = await service.getById('user-123');

      expect(result).toEqual(safeUser);
    });

    it('throws NotFoundError if the user does not exist', async () => {
      mockFindByIdSafe.mockResolvedValue(null);

      await expect(service.getById('user-123')).rejects.toThrow(NotFoundError);
    });
  });
});
