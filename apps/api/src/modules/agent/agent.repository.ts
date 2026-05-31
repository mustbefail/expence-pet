import type { UpdateAgentInput } from '@expense-pet/shared';
import type { PrismaClient } from '@/prisma/client';
import { handlePrismaError } from '@/shared/prisma-error';

const agentSelect = {
  aiPersonality: true,
  agentName: true,
  agentGender: true,
  agentOutfit: true,
  agentBackground: true,
  agentSound: true,
};

export class AgentRepository {
  constructor(private prisma: PrismaClient) {}

  async findByUserId(userId: string) {
    return this.prisma.user.findUnique({ where: { id: userId }, select: agentSelect });
  }

  async update(userId: string, data: UpdateAgentInput) {
    return this.prisma.user
      .update({ where: { id: userId }, data, select: agentSelect })
      .catch(handlePrismaError);
  }
}
