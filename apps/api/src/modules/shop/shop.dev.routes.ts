import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod';
import { z } from 'zod';

const grantSchema = z.object({ points: z.number().int().positive() });
const grantResponse = z.object({ points: z.number().int().nonnegative() });

export const shopDevRoutes: FastifyPluginAsyncZod = async (app) => {
  app.post(
    '/grant',
    { schema: { body: grantSchema, response: { 200: grantResponse } } },
    async (request) => {
      return app.prisma.user.update({
        where: { id: request.userId },
        data: { points: { increment: request.body.points } },
        select: { points: true },
      });
    },
  );
};
