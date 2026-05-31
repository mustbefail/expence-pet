import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ForbiddenError, NotFoundError } from '@/shared/errors';
import type { AgentRepository } from '../agent.repository';
import { AgentService, type CosmeticEquipper } from '../agent.service';

const mockFindByUserId = vi.fn();
const mockUpdate = vi.fn();

const mockRepository = {
  findByUserId: mockFindByUserId,
  update: mockUpdate,
} as unknown as AgentRepository;

const mockEquipByAssetValue = vi.fn();

const mockEquipper: CosmeticEquipper = {
  equipByAssetValue: mockEquipByAssetValue,
};

const mockAgent = {
  aiPersonality: 'FRIENDLY',
  agentName: 'Pet',
  agentGender: 'FEMALE',
  agentOutfit: 'DEFAULT',
  agentBackground: null,
  agentSound: null,
};

describe('AgentService', () => {
  let service: AgentService;

  beforeEach(() => {
    vi.clearAllMocks();
    service = new AgentService(mockRepository, mockEquipper);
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
    it('writes non-cosmetic fields to repository and re-reads', async () => {
      const data = { agentName: 'Buddy' };
      const updated = { ...mockAgent, agentName: 'Buddy' };
      mockUpdate.mockResolvedValue(updated);
      mockFindByUserId.mockResolvedValue(updated);

      const result = await service.update('user-1', data);

      expect(mockUpdate).toHaveBeenCalledWith('user-1', data);
      expect(result).toEqual(updated);
    });

    it('delegates agentOutfit to equipper and does NOT write via repository', async () => {
      const data = { agentOutfit: 'CASUAL' as const };
      mockEquipByAssetValue.mockResolvedValue(undefined);
      mockFindByUserId.mockResolvedValue({ ...mockAgent, agentOutfit: 'CASUAL' });

      await service.update('user-1', data);

      expect(mockEquipByAssetValue).toHaveBeenCalledWith('user-1', 'SKIN', 'CASUAL');
      expect(mockUpdate).not.toHaveBeenCalled();
    });

    it('delegates agentOutfit to equipper alongside non-cosmetic fields', async () => {
      const data = { agentName: 'Buddy', agentOutfit: 'FORMAL' as const };
      mockUpdate.mockResolvedValue({ ...mockAgent, agentName: 'Buddy' });
      mockEquipByAssetValue.mockResolvedValue(undefined);
      mockFindByUserId.mockResolvedValue({
        ...mockAgent,
        agentName: 'Buddy',
        agentOutfit: 'FORMAL',
      });

      await service.update('user-1', data);

      expect(mockUpdate).toHaveBeenCalledWith('user-1', { agentName: 'Buddy' });
      expect(mockEquipByAssetValue).toHaveBeenCalledWith('user-1', 'SKIN', 'FORMAL');
    });

    it('propagates ForbiddenError from equipper when outfit not owned', async () => {
      const data = { agentOutfit: 'VINTAGE' as const };
      mockEquipByAssetValue.mockRejectedValue(new ForbiddenError('You do not own this cosmetic'));

      await expect(service.update('user-1', data)).rejects.toThrow(ForbiddenError);
    });
  });
});
