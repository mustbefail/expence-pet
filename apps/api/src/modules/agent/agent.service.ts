import type { UpdateAgentInput } from '@expense-pet/shared';
import { NotFoundError } from '@/shared/errors';
import type { AgentRepository } from './agent.repository';

export interface CosmeticEquipper {
  equipByAssetValue(userId: string, type: string, value: string | null): Promise<void>;
}

export class AgentService {
  constructor(
    private repository: AgentRepository,
    private equipper?: CosmeticEquipper,
  ) {}

  async get(userId: string) {
    const agent = await this.repository.findByUserId(userId);
    if (!agent) throw new NotFoundError('User not found');
    return agent;
  }

  async update(userId: string, data: UpdateAgentInput) {
    const { agentOutfit, ...rest } = data;
    if (Object.keys(rest).length > 0) {
      await this.repository.update(userId, rest as UpdateAgentInput);
    }
    if (agentOutfit !== undefined && this.equipper) {
      await this.equipper.equipByAssetValue(userId, 'SKIN', agentOutfit);
    }
    return this.get(userId);
  }
}
