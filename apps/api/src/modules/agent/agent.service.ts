import type { UpdateAgentInput } from '@expense-pet/shared';
import { NotFoundError } from '@/shared/errors';
import type { AgentRepository } from './agent.repository';

export class AgentService {
  constructor(private repository: AgentRepository) {}

  async get(userId: string) {
    const agent = await this.repository.findByUserId(userId);
    if (!agent) throw new NotFoundError('User not found');
    return agent;
  }

  async update(userId: string, data: UpdateAgentInput) {
    return this.repository.update(userId, data);
  }
}
