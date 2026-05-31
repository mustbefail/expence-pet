import {
  pendingCheckSchema,
  reflectionAnswerSchema,
  reflectionCheckSchema,
} from '@expense-pet/shared';
import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod';
import { z } from 'zod';
import { paramsSchema } from '@/shared/schema';
import { ReflectionRepository } from './reflection.repository';
import { ReflectionService } from './reflection.service';

const pendingChecksResponse = z.object({ checks: z.array(pendingCheckSchema) });
const checkResponse = z.object({ check: reflectionCheckSchema });

export const reflectionRoutes: FastifyPluginAsyncZod = async (app) => {
  const repository = new ReflectionRepository(app.prisma);
  const service = new ReflectionService(repository);

  app.get(
    '/checks/pending',
    { schema: { response: { 200: pendingChecksResponse } } },
    async (request) => {
      const checks = await service.pendingChecks(request.userId);
      app.log.info(
        `Retrieved ${checks.length} pending reflection checks for user ${request.userId}`,
      );
      return { checks };
    },
  );

  app.patch(
    '/checks/:id/answer',
    {
      schema: {
        params: paramsSchema,
        body: reflectionAnswerSchema,
        response: { 200: checkResponse },
      },
    },
    async (request) => {
      const check = await service.answer(request.userId, request.params.id, request.body.sentiment);
      app.log.info(`Answered reflection check ${request.params.id} for user ${request.userId}`);
      return { check };
    },
  );
};
