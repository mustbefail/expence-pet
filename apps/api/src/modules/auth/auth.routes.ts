import { loginSchema, registerSchema, tokenResponseSchema } from '@expense-pet/shared';
import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod';
import { UserService } from '@/modules/user/user.service';
import { UnauthorizedError } from '@/shared/errors';
import { AuthService } from './auth.service';

const loginOpts = { schema: { body: loginSchema, response: { 200: tokenResponseSchema } } };
const registerOpts = { schema: { body: registerSchema, response: { 201: tokenResponseSchema } } };
const refreshOpts = { schema: { response: { 200: tokenResponseSchema } } };

const cookiePath = { path: '/auth' };

export const authRoutes: FastifyPluginAsyncZod = async (app) => {
  const authService = new AuthService(app.prisma);
  const userService = new UserService(app.prisma);

  app.post('/register', registerOpts, async (request, reply) => {
    const { email, password } = request.body;
    const userId = await userService.create(email, password);
    const { accessToken, refreshToken } = authService.generateToken(userId);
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

  app.post('/refresh', refreshOpts, async (request, reply) => {
    const { refreshToken } = request.cookies;
    if (!refreshToken) throw new UnauthorizedError('Missing refresh token');
    const { accessToken, refreshToken: newRefreshToken } = await authService.refresh(refreshToken);
    reply.setCookie('refreshToken', newRefreshToken, {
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
