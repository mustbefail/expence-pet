import { beforeEach, describe, expect, it, vi } from 'vitest';
import { BadRequestError, NotFoundError } from '@/shared/errors';
import type { CategoriesRepository } from '../categories.repository';
import { CategoriesService } from '../categories.service';

const mockRepository = {
  create: vi.fn(),
  findOwnedCategory: vi.fn(),
  update: vi.fn(),
  findBaseCategory: vi.fn(),
  deleteAndReassign: vi.fn(),
  getUserCategories: vi.fn(),
} as unknown as CategoriesRepository;

const mockCategory = {
  id: 10,
  title: 'Кіно',
  userId: 'user-123',
  isBase: false,
};

const mockBaseCategory = {
  id: 1,
  title: 'Інше',
  userId: null,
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
    it('throws NotFoundError if user does not own the category (incl. defaults)', async () => {
      vi.mocked(mockRepository.findOwnedCategory).mockResolvedValue(null);

      await expect(service.update('user-123', 10, { title: 'New' })).rejects.toThrow(NotFoundError);
      expect(mockRepository.update).not.toHaveBeenCalled();
    });

    it('throws BadRequestError for base category', async () => {
      vi.mocked(mockRepository.findOwnedCategory).mockResolvedValue({
        ...mockCategory,
        isBase: true,
      });

      await expect(service.update('user-123', 10, { title: 'New' })).rejects.toThrow(
        BadRequestError,
      );
      expect(mockRepository.update).not.toHaveBeenCalled();
    });

    it('updates and returns updated category', async () => {
      vi.mocked(mockRepository.findOwnedCategory).mockResolvedValue(mockCategory);
      vi.mocked(mockRepository.update).mockResolvedValue({ ...mockCategory, title: 'New' });

      const result = await service.update('user-123', 10, { title: 'New' });

      expect(result).toEqual({ ...mockCategory, title: 'New' });
      expect(mockRepository.update).toHaveBeenCalledWith(10, { title: 'New' });
    });
  });

  describe('delete', () => {
    it('throws NotFoundError if user does not own the category', async () => {
      vi.mocked(mockRepository.findOwnedCategory).mockResolvedValue(null);

      await expect(service.delete('user-123', 10)).rejects.toThrow(NotFoundError);
      expect(mockRepository.deleteAndReassign).not.toHaveBeenCalled();
    });

    it('throws BadRequestError for base category', async () => {
      vi.mocked(mockRepository.findOwnedCategory).mockResolvedValue({
        ...mockCategory,
        isBase: true,
      });

      await expect(service.delete('user-123', 10)).rejects.toThrow(BadRequestError);
      expect(mockRepository.deleteAndReassign).not.toHaveBeenCalled();
    });

    it('throws NotFoundError if base category is missing in DB', async () => {
      vi.mocked(mockRepository.findOwnedCategory).mockResolvedValue(mockCategory);
      vi.mocked(mockRepository.findBaseCategory).mockResolvedValue(null);

      await expect(service.delete('user-123', 10)).rejects.toThrow(NotFoundError);
      expect(mockRepository.deleteAndReassign).not.toHaveBeenCalled();
    });

    it('reassigns expenses to base then deletes via deleteAndReassign', async () => {
      vi.mocked(mockRepository.findOwnedCategory).mockResolvedValue(mockCategory);
      vi.mocked(mockRepository.findBaseCategory).mockResolvedValue(mockBaseCategory);
      vi.mocked(mockRepository.deleteAndReassign).mockResolvedValue(mockCategory);

      const result = await service.delete('user-123', 10);

      expect(mockRepository.deleteAndReassign).toHaveBeenCalledWith('user-123', 10, 1);
      expect(result).toEqual(mockCategory);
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
