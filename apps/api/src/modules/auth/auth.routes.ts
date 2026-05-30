import { loginSchema, registerSchema, tokenResponseSchema } from '@expense-pet/shared';
import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod';
import { UserRepository } from '@/modules/user/user.repository';
import { UserService } from '@/modules/user/user.service';
import { UnauthorizedError } from '@/shared/errors';
import { AuthService } from './auth.service';

const rateLimitOpts = { config: { rateLimit: { max: 5, timeWindow: '1 minute' } } };
const loginOpts = {
  schema: { body: loginSchema, response: { 200: tokenResponseSchema } },
  ...rateLimitOpts,
};
const registerOpts = {
  schema: { body: registerSchema, response: { 201: tokenResponseSchema } },
  ...rateLimitOpts,
};

const cookieConfig = {
  httpOnly: true,
  secure: true,
  sameSite: 'strict',
  path: '/api/auth',
  maxAge: 60 * 60 * 24 * 30,
} as const;

const removeCookieConfig = { path: '/api/auth' } as const;

export const authRoutes: FastifyPluginAsyncZod = async (app) => {
  const userRepository = new UserRepository(app.prisma);
  const authService = new AuthService(userRepository);
  const userService = new UserService(userRepository);

  app.post('/register', registerOpts, async (request, reply) => {
    const { email, password } = request.body;
    const userId = await userService.create(email, password);
    const { accessToken, refreshToken } = authService.generateToken(userId);
    reply.setCookie('refreshToken', refreshToken, cookieConfig);
    reply.status(201);
    return { accessToken, refreshToken };
  });

  app.post('/login', loginOpts, async (request, reply) => {
    const { email, password } = request.body;
    const { accessToken, refreshToken } = await authService.login(email, password);
    reply.setCookie('refreshToken', refreshToken, cookieConfig);
    return { accessToken, refreshToken };
  });

  app.post('/refresh', async (request, reply) => {
    const refreshToken = request.cookies.refreshToken;
    if (!refreshToken) throw new UnauthorizedError('Missing refresh token');
    const { accessToken, refreshToken: newRefreshToken } = await authService.refresh(refreshToken);
    reply.setCookie('refreshToken', newRefreshToken, cookieConfig);
    return { accessToken, refreshToken: newRefreshToken };
  });

  app.post('/logout', async (_, reply) => {
    // TODO: implement access token denylist (Redis) for immediate invalidation
    reply.clearCookie('refreshToken', removeCookieConfig);
    return reply.send();
  });
};
