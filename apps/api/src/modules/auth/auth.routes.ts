import { loginSchema } from '@expense-pet/shared';
import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod';
import { UnauthorizedError } from '../../shared/errors';
import { AuthService } from './auth.service';

const loginOpts = { schema: { body: loginSchema } };

const cookiePath = { path: '/auth' };

export const authRoutes: FastifyPluginAsyncZod = async (app) => {
  const authService = new AuthService(app.prisma);

  app.post('/login', loginOpts, async (request, reply) => {
    const { email, password } = request.body;
    const { accessToken, refreshToken } = await authService.login(email, password);
    reply.setCookie('refreshToken', refreshToken, {
      httpOnly: true,
      secure: true,
      sameSite: 'strict',
      path: '/auth',
      maxAge: 60 * 60 * 24 * 30,
    });
    return { accessToken };
  });

  app.post('/refresh', async (request, reply) => {
    const { refreshToken } = request.cookies;
    if (!refreshToken) throw new UnauthorizedError('Missing refresh token');
    const { accessToken } = await authService.refresh(refreshToken);
    reply.setCookie('refreshToken', refreshToken, {
      httpOnly: true,
      secure: true,
      sameSite: 'strict',
      path: '/auth',
      maxAge: 60 * 60 * 24 * 30,
    });
    return { accessToken };
  });

  app.post('/logout', async (_, reply) => {
    reply.clearCookie('refreshToken', cookiePath);
    return reply.send();
  });
};
