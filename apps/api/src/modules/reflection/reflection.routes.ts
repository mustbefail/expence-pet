import {
  adviceLogResponseSchema,
  adviceOutcomeSchema,
  adviceResponseSchema,
  createAdviceSchema,
  pendingCheckSchema,
  purchaseAdviceSchema,
  reflectionAnswerSchema,
  reflectionCheckSchema,
} from '@expense-pet/shared';
import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod';
import { z } from 'zod';
import { paramsSchema } from '@/shared/schema';
import { AdviceRepository } from './advice.repository';
import { AdvisorService } from './advisor.service';
import { ReflectionRepository } from './reflection.repository';
import { ReflectionService } from './reflection.service';

const pendingChecksResponse = z.object({ checks: z.array(pendingCheckSchema) });
const checkResponse = z.object({ check: reflectionCheckSchema });
const adviceOutcomeResponse = z.object({ advice: purchaseAdviceSchema });

export const reflectionRoutes: FastifyPluginAsyncZod = async (app) => {
  const repository = new ReflectionRepository(app.prisma);
  const service = new ReflectionService(repository);

  const adviceRepository = new AdviceRepository(app.prisma);
  const advisorService = new AdvisorService(adviceRepository, app.log);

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

  app.post(
    '/advice',
    { schema: { body: createAdviceSchema, response: { 200: adviceResponseSchema } } },
    async (request) => {
      const advice = await advisorService.getAdvice(request.userId, request.body);
      app.log.info(`Created purchase advice ${advice.id} for user ${request.userId}`);
      return advice;
    },
  );

  app.patch(
    '/advice/:id/outcome',
    {
      schema: {
        params: paramsSchema,
        body: adviceOutcomeSchema,
        response: { 200: adviceOutcomeResponse },
      },
    },
    async (request) => {
      const advice = await advisorService.resolveOutcome(
        request.userId,
        request.params.id,
        request.body,
      );
      app.log.info(`Resolved outcome for advice ${request.params.id} for user ${request.userId}`);
      return { advice };
    },
  );

  app.get(
    '/advice',
    { schema: { response: { 200: adviceLogResponseSchema } } },
    async (request) => {
      const result = await advisorService.listAdvice(request.userId);
      app.log.info(`Listed ${result.advices.length} advices for user ${request.userId}`);
      return result;
    },
  );
};
