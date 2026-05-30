import { beforeEach, describe, expect, it, vi } from 'vitest';
import { NotFoundError } from '@/shared/errors';
import type { AgentRepository } from '../agent.repository';
import { AgentService } from '../agent.service';

const mockFindByUserId = vi.fn();
const mockUpdate = vi.fn();

const mockRepository = {
  findByUserId: mockFindByUserId,
  update: mockUpdate,
} as unknown as AgentRepository;

const mockAgent = {
  aiPersonality: 'FRIENDLY',
  agentName: 'Pet',
  agentGender: 'FEMALE',
  agentOutfit: 'DEFAULT',
};

describe('AgentService', () => {
  let service: AgentService;

  beforeEach(() => {
    vi.clearAllMocks();
    service = new AgentService(mockRepository);
  });

  describe('get', () => {
    it('returns the agent config when the user exists', async () => {
      mockFindByUserId.mockResolvedValue(mockAgent);

      const result = await service.get('user-1');

      expect(result).toEqual(mockAgent);
      expect(mockFindByUserId).toHaveBeenCalledWith('user-1');
    });

    it('throws NotFoundError when the user does not exist', async () => {
      mockFindByUserId.mockResolvedValue(null);

      await expect(service.get('user-1')).rejects.toThrow(NotFoundError);
    });
  });

  describe('update', () => {
    it('delegates to the repository', async () => {
      const data = { agentName: 'Buddy' };
      mockUpdate.mockResolvedValue({ ...mockAgent, agentName: 'Buddy' });

      const result = await service.update('user-1', data);

      expect(mockUpdate).toHaveBeenCalledWith('user-1', data);
      expect(result).toEqual({ ...mockAgent, agentName: 'Buddy' });
    });
  });
});
