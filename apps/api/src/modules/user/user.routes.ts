import { userSafeSchema, userUpdateSchema } from '@expense-pet/shared';
import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod';
import { z } from 'zod';
import { UserService } from '@/modules/user/user.service';

const userResponse = z.object({ user: userSafeSchema });
const deleteResponse = z.object({ message: z.string(), userId: z.uuid() });

export const userRoutes: FastifyPluginAsyncZod = async (app) => {
  const service = new UserService(app.prisma);

  app.get('/', { schema: { response: { 200: userResponse } } }, async (request) => ({
    user: await service.getById(request.userId),
  }));

  app.put(
    '/',
    { schema: { body: userUpdateSchema, response: { 200: userResponse } } },
    async (request) => ({
      user: await service.update(request.userId, request.body),
    }),
  );
  app.delete('/', { schema: { response: { 200: deleteResponse } } }, async (request) => {
    await service.delete(request.userId);
    return { message: `User deleted`, userId: request.userId };
  });
};
