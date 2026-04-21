import { beforeEach, describe, expect, it, vi } from 'vitest';
import { BadRequestError, NotFoundError } from '@/shared/errors';
import type { CategoriesRepository } from '../categories.repository';
import { CategoriesService } from '../categories.service';

const mockRepository = {
  create: vi.fn(),
  findUserCategory: vi.fn(),
  update: vi.fn(),
  delete: vi.fn(),
  findBaseCategory: vi.fn(),
  reassignExpenses: vi.fn(),
  getUserCategories: vi.fn(),
} as unknown as CategoriesRepository;

const mockCategory = {
  id: 10,
  title: 'Кіно',
  isDefault: false,
  isBase: false,
};

const mockUserCategory = {
  userId: 'user-123',
  categoryId: 10,
  category: mockCategory,
};

const mockBaseCategory = {
  id: 1,
  title: 'Інше',
  isDefault: true,
  isBase: true,
};

describe('CategoriesService', () => {
  let service: CategoriesService;

  beforeEach(() => {
    vi.clearAllMocks();
    service = new CategoriesService(mockRepository);
  });

  describe('create', () => {
    it('delegates to repository and returns category', async () => {
      vi.mocked(mockRepository.create).mockResolvedValue(mockCategory);

      const result = await service.create('user-123', { title: 'Кіно' });

      expect(result).toEqual(mockCategory);
      expect(mockRepository.create).toHaveBeenCalledWith('user-123', { title: 'Кіно' });
    });
  });

  describe('update', () => {
    it('throws NotFoundError if user has no access to category', async () => {
      vi.mocked(mockRepository.findUserCategory).mockResolvedValue(null);

      await expect(service.update('user-123', 10, { title: 'New' })).rejects.toThrow(NotFoundError);
      expect(mockRepository.update).not.toHaveBeenCalled();
    });

    it('throws BadRequestError for default category', async () => {
      vi.mocked(mockRepository.findUserCategory).mockResolvedValue({
        ...mockUserCategory,
        category: { ...mockCategory, isDefault: true },
      });

      await expect(service.update('user-123', 10, { title: 'New' })).rejects.toThrow(
        BadRequestError,
      );
      expect(mockRepository.update).not.toHaveBeenCalled();
    });

    it('throws BadRequestError for base category', async () => {
      vi.mocked(mockRepository.findUserCategory).mockResolvedValue({
        ...mockUserCategory,
        category: { ...mockCategory, isDefault: false, isBase: true },
      });

      await expect(service.update('user-123', 10, { title: 'New' })).rejects.toThrow(
        BadRequestError,
      );
      expect(mockRepository.update).not.toHaveBeenCalled();
    });

    it('updates and returns updated category', async () => {
      vi.mocked(mockRepository.findUserCategory).mockResolvedValue(mockUserCategory);
      vi.mocked(mockRepository.update).mockResolvedValue({ ...mockCategory, title: 'New' });

      const result = await service.update('user-123', 10, { title: 'New' });

      expect(result).toEqual({ ...mockCategory, title: 'New' });
      expect(mockRepository.update).toHaveBeenCalledWith(10, { title: 'New' });
    });
  });

  describe('delete', () => {
    it('throws NotFoundError if user has no access to category', async () => {
      vi.mocked(mockRepository.findUserCategory).mockResolvedValue(null);

      await expect(service.delete('user-123', 10)).rejects.toThrow(NotFoundError);
      expect(mockRepository.delete).not.toHaveBeenCalled();
    });

    it('throws BadRequestError for default category', async () => {
      vi.mocked(mockRepository.findUserCategory).mockResolvedValue({
        ...mockUserCategory,
        category: { ...mockCategory, isDefault: true },
      });

      await expect(service.delete('user-123', 10)).rejects.toThrow(BadRequestError);
      expect(mockRepository.delete).not.toHaveBeenCalled();
    });

    it('throws NotFoundError if base category is missing in DB', async () => {
      vi.mocked(mockRepository.findUserCategory).mockResolvedValue(mockUserCategory);
      vi.mocked(mockRepository.findBaseCategory).mockResolvedValue(null);

      await expect(service.delete('user-123', 10)).rejects.toThrow(NotFoundError);
      expect(mockRepository.delete).not.toHaveBeenCalled();
    });

    it('reassigns expenses to base category then deletes', async () => {
      vi.mocked(mockRepository.findUserCategory).mockResolvedValue(mockUserCategory);
      vi.mocked(mockRepository.findBaseCategory).mockResolvedValue(mockBaseCategory);
      vi.mocked(mockRepository.reassignExpenses).mockResolvedValue(undefined);
      vi.mocked(mockRepository.delete).mockResolvedValue(mockCategory);

      const result = await service.delete('user-123', 10);

      expect(mockRepository.reassignExpenses).toHaveBeenCalledWith(10, 1, 'user-123');
      expect(mockRepository.delete).toHaveBeenCalledWith(10);
      expect(result).toEqual(mockCategory);
    });

    it('reassigns before deleting (order matters)', async () => {
      const callOrder: string[] = [];
      vi.mocked(mockRepository.findUserCategory).mockResolvedValue(mockUserCategory);
      vi.mocked(mockRepository.findBaseCategory).mockResolvedValue(mockBaseCategory);
      vi.mocked(mockRepository.reassignExpenses).mockImplementation(async () => {
        callOrder.push('reassign');
      });
      vi.mocked(mockRepository.delete).mockImplementation(async () => {
        callOrder.push('delete');
        return mockCategory;
      });

      await service.delete('user-123', 10);

      expect(callOrder).toEqual(['reassign', 'delete']);
    });
  });

  describe('all', () => {
    it('returns all categories for user', async () => {
      vi.mocked(mockRepository.getUserCategories).mockResolvedValue([mockCategory]);

      const result = await service.all('user-123');

      expect(result).toEqual([mockCategory]);
      expect(mockRepository.getUserCategories).toHaveBeenCalledWith('user-123');
    });

    it('returns empty array if user has no categories', async () => {
      vi.mocked(mockRepository.getUserCategories).mockResolvedValue([]);

      const result = await service.all('user-123');

      expect(result).toEqual([]);
    });
  });
});
