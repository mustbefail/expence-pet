import { userSafeSchema, userUpdateSchema } from '@expense-pet/shared';
import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod';
import { z } from 'zod';
import { UserService } from '@/modules/user/user.service';
import { paramsSchema } from '@/shared/schema';

const userResponse = z.object({ user: userSafeSchema });
const usersResponse = z.object({ users: z.array(userSafeSchema) });
const deleteResponse = z.object({ message: z.string(), userId: z.string() });

const byIdOpts = { schema: { params: paramsSchema, response: { 200: userResponse } } };

export const userRoutes: FastifyPluginAsyncZod = async (app) => {
  const service = new UserService(app.prisma);

  app.get('/all', { schema: { response: { 200: usersResponse } } }, async () => ({
    users: await service.getAll(),
  }));
  // get current user info
  app.get('/', { schema: { response: { 200: userResponse } } }, async (request) => ({
    user: await service.getById(request.userId),
  }));
  // get user info by id
  // TODO: remove if it's not needed
  app.get('/:id', byIdOpts, async (request) => ({
    user: await service.getById(request.params.id),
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
