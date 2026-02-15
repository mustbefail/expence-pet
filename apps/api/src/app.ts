import cors from '@fastify/cors';
import Fastify, { type FastifyServerOptions } from 'fastify';
import { env } from './config/env';
import authPlugin from './plugins/auth';
import errorHandlerPlugin from './plugins/error-handler';
import prismaPlugin from './plugins/prisma';

export async function buildApp(opts?: FastifyServerOptions) {
  const app = Fastify({
    logger: env.NODE_ENV !== 'test',
    ...opts,
  });

  // --- Plugins ---
  await app.register(cors, { origin: env.CORS_ORIGIN });
  await app.register(errorHandlerPlugin);
  await app.register(prismaPlugin);
  await app.register(authPlugin);

  // --- Routes ---
  // TODO: подключить модули
  // await app.register(authRoutes, { prefix: '/auth' });
  // await app.register(expenseRoutes, { prefix: '/expenses' });
  // await app.register(budgetRoutes, { prefix: '/budgets' });

  // --- Health check ---
  app.get('/health', async () => ({
    status: 'ok',
    timestamp: new Date().toISOString(),
  }));

  return app;
}
