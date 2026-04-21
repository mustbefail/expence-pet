import { agentSchema, updateAgentSchema } from '@expense-pet/shared';
import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod';
import { z } from 'zod';
import { NotFoundError } from '@/shared/errors';
import { handlePrismaError } from '@/shared/prisma-error';

const agentSelect = {
  aiPersonality: true,
  agentName: true,
  agentGender: true,
  agentOutfit: true,
};

const agentResponse = z.object({ agent: agentSchema });

export const agentRoutes: FastifyPluginAsyncZod = async (app) => {
  // GET /agent — отримати поточну конфігурацію агента
  app.get('/', { schema: { response: { 200: agentResponse } } }, async (request) => {
    const agent = await app.prisma.user.findUnique({
      where: { id: request.userId },
      select: agentSelect,
    });
    if (!agent) throw new NotFoundError('User not found');
    return { agent };
  });

  // PUT /agent — оновити конфігурацію агента
  app.put(
    '/',
    { schema: { body: updateAgentSchema, response: { 200: agentResponse } } },
    async (request) => {
      const agent = await app.prisma.user
        .update({
          where: { id: request.userId },
          data: request.body,
          select: agentSelect,
        })
        .catch(handlePrismaError);
      return { agent };
    },
  );
};
