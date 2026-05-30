import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { PrismaClient } from '@/prisma/client';
import { NotFoundError } from '@/shared/errors';
import { AiRepository } from '../ai.repository';
import { AiService } from '../ai.service';

// ai.service.ts imports `@/config/env` (eager `envSchema.parse` at load) and constructs
// `new OpenAI({ apiKey, baseURL })` in its constructor (the SDK throws on a missing key).
// Substituting the env module factory bypasses the parse and supplies truthy creds.
vi.mock('@/config/env', () => ({
  env: {
    DEEPSEEK_API_KEY: 'x',
    DEEPSEEK_BASE_URL: 'https://x',
    DEEPSEEK_MODEL: 'x',
  },
}));

const mockFindExpenseOwnership = vi.fn();
const mockGetCommentByExpenseId = vi.fn();
const mockGetAllObservations = vi.fn();
const mockDecayAllWeights = vi.fn();

const mockRepo = {
  findExpenseOwnership: mockFindExpenseOwnership,
  getCommentByExpenseId: mockGetCommentByExpenseId,
  getAllObservations: mockGetAllObservations,
  decayAllWeights: mockDecayAllWeights,
} as unknown as AiRepository;

const mockLog = { error: vi.fn() };

describe('AiService', () => {
  let service: AiService;

  beforeEach(() => {
    vi.clearAllMocks();
    service = new AiService(mockRepo, mockLog);
  });

  describe('getComment', () => {
    it('throws NotFoundError and skips the unscoped comment fetch when ownership fails', async () => {
      mockFindExpenseOwnership.mockResolvedValue(null);

      await expect(service.getComment('expense-1', 'user-1')).rejects.toBeInstanceOf(NotFoundError);
      // IDOR guard: getCommentByExpenseId is unscoped (expenseId only), so it must never run
      // unless the ownership check passed first. This fails if the two calls are reordered.
      expect(mockGetCommentByExpenseId).not.toHaveBeenCalled();
    });

    it('returns the comment when the user owns the expense', async () => {
      mockFindExpenseOwnership.mockResolvedValue({ id: 'expense-1' });
      const comment = { expenseId: 'expense-1', content: 'hi' };
      mockGetCommentByExpenseId.mockResolvedValue(comment);

      const result = await service.getComment('expense-1', 'user-1');

      expect(mockGetCommentByExpenseId).toHaveBeenCalledWith('expense-1');
      expect(result).toBe(comment);
    });
  });

  describe('getAllObservations', () => {
    it('delegates to the repository', async () => {
      const observations = [{ tag: 'кава' }];
      mockGetAllObservations.mockResolvedValue(observations);

      const result = await service.getAllObservations('user-1');

      expect(mockGetAllObservations).toHaveBeenCalledWith('user-1');
      expect(result).toBe(observations);
    });
  });

  describe('decayWeights', () => {
    it('delegates to the repository', async () => {
      mockDecayAllWeights.mockResolvedValue({ processed: 3 });

      const result = await service.decayWeights();

      expect(mockDecayAllWeights).toHaveBeenCalled();
      expect(result).toEqual({ processed: 3 });
    });
  });
});

describe('AiRepository.getAllObservations', () => {
  it('queries all observations without the active-weight filter or take limit', async () => {
    const findMany = vi.fn().mockResolvedValue([]);
    const prisma = { aiObservation: { findMany } } as unknown as PrismaClient;
    const repo = new AiRepository(prisma);

    await repo.getAllObservations('user-1');

    // Pins the distinction from getActiveObservations (weight > 0.05, take: 10).
    expect(findMany).toHaveBeenCalledWith({
      where: { userId: 'user-1' },
      orderBy: { weight: 'desc' },
    });
  });
});
