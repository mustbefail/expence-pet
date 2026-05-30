import { aiCommentSchema, aiObservationSchema } from '@expense-pet/shared';
import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod';
import { z } from 'zod';
import { paramsSchema } from '@/shared/schema';
import { AiRepository } from './ai.repository';
import { AiService } from './ai.service';

export const aiRoutes: FastifyPluginAsyncZod = async (app) => {
  const repository = new AiRepository(app.prisma);
  const service = new AiService(repository, app.log);

  // GET /ai/expenses/:id/stream — SSE стрімінг AI коментаря
  app.get(
    '/expenses/:id/stream',
    {
      schema: {
        params: paramsSchema,
        hide: true, // SSE не сумісний зі стандартною Zod серіалізацією
      },
    },
    async (request, reply) => {
      reply.raw.writeHead(200, {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        Connection: 'keep-alive',
        'X-Accel-Buffering': 'no',
      });

      try {
        await service.streamComment(request.params.id, request.userId, (text) => {
          reply.raw.write(`data: ${JSON.stringify({ text })}\n\n`);
        });
        reply.raw.write('data: [DONE]\n\n');
      } catch (err) {
        app.log.error(err, 'SSE stream error');
        reply.raw.write(
          `event: error\ndata: ${JSON.stringify({ message: 'Failed to generate comment' })}\n\n`,
        );
      }

      reply.raw.end();
      return reply;
    },
  );

  // GET /ai/expenses/:id/comment — отримати збережений коментар
  app.get(
    '/expenses/:id/comment',
    {
      schema: {
        params: paramsSchema,
        response: { 200: z.object({ comment: aiCommentSchema.nullable() }) },
      },
    },
    async (request) => {
      const comment = await service.getComment(request.params.id, request.userId);
      return { comment };
    },
  );

  // GET /ai/observations — активні спостереження користувача
  app.get(
    '/observations',
    {
      schema: {
        response: { 200: z.object({ observations: z.array(aiObservationSchema) }) },
      },
    },
    async (request) => {
      const observations = await service.getAllObservations(request.userId);
      return { observations };
    },
  );

  // POST /ai/observations/decay — ручний тригер загасання ваги (для cron/admin)
  app.post(
    '/observations/decay',
    {
      schema: {
        response: { 200: z.object({ processed: z.number() }) },
      },
    },
    async () => {
      return service.decayWeights();
    },
  );
};
