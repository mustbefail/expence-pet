import { beforeEach, describe, expect, it, vi } from 'vitest';
import { NotFoundError } from '@/shared/errors';
import type { ReflectionRepository } from '../reflection.repository';
import { ReflectionService } from '../reflection.service';

const mockFindPendingChecks = vi.fn();
const mockAnswerCheck = vi.fn();

const mockRepository = {
  findPendingChecks: mockFindPendingChecks,
  answerCheck: mockAnswerCheck,
} as unknown as ReflectionRepository;

const mockPendingCheck = {
  id: 'check-1',
  expenseId: 'exp-1',
  dueAt: new Date('2026-02-04'),
  expense: {
    id: 'exp-1',
    amount: '100.00',
    description: 'Test',
    date: new Date('2026-02-01'),
    category: { id: 1, title: 'Їжа' },
  },
};

const mockAnsweredCheck = {
  id: 'check-1',
  expenseId: 'exp-1',
  sentiment: 'SATISFIED' as const,
  dueAt: new Date('2026-02-04'),
  answeredAt: new Date('2026-02-05'),
};

describe('ReflectionService', () => {
  let service: ReflectionService;

  beforeEach(() => {
    vi.clearAllMocks();
    service = new ReflectionService(mockRepository);
  });

  describe('pendingChecks', () => {
    it('delegates to repository with a current Date', async () => {
      mockFindPendingChecks.mockResolvedValue([mockPendingCheck]);

      const result = await service.pendingChecks('user-123');

      expect(result).toEqual([mockPendingCheck]);
      expect(mockFindPendingChecks).toHaveBeenCalledWith('user-123', expect.any(Date));
    });

    it('returns empty array when no pending checks', async () => {
      mockFindPendingChecks.mockResolvedValue([]);

      const result = await service.pendingChecks('user-123');

      expect(result).toEqual([]);
    });
  });

  describe('answer', () => {
    it('delegates to repository with userId, checkId, and sentiment', async () => {
      mockAnswerCheck.mockResolvedValue(mockAnsweredCheck);

      const result = await service.answer('user-123', 'check-1', 'SATISFIED');

      expect(result).toEqual(mockAnsweredCheck);
      expect(mockAnswerCheck).toHaveBeenCalledWith('user-123', 'check-1', 'SATISFIED');
    });

    it('propagates NotFoundError from repository', async () => {
      mockAnswerCheck.mockRejectedValue(new NotFoundError('Reflection check not found'));

      await expect(service.answer('user-123', 'check-1', 'REGRET')).rejects.toThrow(NotFoundError);
    });
  });
});
