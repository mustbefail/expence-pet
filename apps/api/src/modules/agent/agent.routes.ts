import { agentSchema, updateAgentSchema } from '@expense-pet/shared';
import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod';
import { z } from 'zod';
import { AgentRepository } from './agent.repository';
import { AgentService } from './agent.service';

const agentResponse = z.object({ agent: agentSchema });

export const agentRoutes: FastifyPluginAsyncZod = async (app) => {
  const repository = new AgentRepository(app.prisma);
  const service = new AgentService(repository);

  app.get('/', { schema: { response: { 200: agentResponse } } }, async (request) => ({
    agent: await service.get(request.userId),
  }));

  app.put(
    '/',
    { schema: { body: updateAgentSchema, response: { 200: agentResponse } } },
    async (request) => ({
      agent: await service.update(request.userId, request.body),
    }),
  );
};
