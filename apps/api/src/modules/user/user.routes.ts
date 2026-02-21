import { registerSchema } from '@expense-pet/shared';
import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod';
import { AuthService } from '../auth/auth.service';
import { UserService } from './user.service';

export const userRoutes: FastifyPluginAsyncZod = async (app) => {
  const userService = new UserService(app.prisma);
  const authService = new AuthService(app.prisma);

  app.post('/', { schema: { body: registerSchema } }, async (request, reply) => {
    const { email, password } = request.body;
    const user = await userService.create(email, password);
    const { accessToken, refreshToken } = authService.generateToken(user.id);
    reply.setCookie('refreshToken', refreshToken, {
      httpOnly: true,
      secure: true,
      sameSite: 'strict',
      path: '/auth',
      maxAge: 60 * 60 * 24 * 30,
    });
    reply.status(201);
    return { accessToken };
  });

  app.get('/all', async () => ({}));
  app.get('/:id', async () => ({}));
  app.put('/:id', async () => ({}));
  app.delete('/:id', async () => ({}));
};
