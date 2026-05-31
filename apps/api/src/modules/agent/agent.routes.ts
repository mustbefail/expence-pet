import { agentSchema, updateAgentSchema } from '@expense-pet/shared';
import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod';
import { z } from 'zod';
import { ShopRepository } from '@/modules/shop/shop.repository';
import { ShopService } from '@/modules/shop/shop.service';
import { AgentRepository } from './agent.repository';
import { AgentService } from './agent.service';

const agentResponse = z.object({ agent: agentSchema });

export const agentRoutes: FastifyPluginAsyncZod = async (app) => {
  const agentRepository = new AgentRepository(app.prisma);
  const shopRepository = new ShopRepository(app.prisma);
  const shopService = new ShopService(shopRepository);
  const service = new AgentService(agentRepository, shopService);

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
