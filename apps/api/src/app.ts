import cookiePlugin from '@fastify/cookie';
import cors from '@fastify/cors';
import helmet from '@fastify/helmet';
import fastifyRateLimit from '@fastify/rate-limit';
import fastifySwagger from '@fastify/swagger';
import fastifySwaggerUI from '@fastify/swagger-ui';
import Fastify, { type FastifyServerOptions } from 'fastify';
import {
  serializerCompiler,
  validatorCompiler,
  type ZodTypeProvider,
} from 'fastify-type-provider-zod';
import { categoriesRoutes } from '@/modules/categories/categories.routes';
import { env } from './config/env';
import { envToLogger, swaggerOpts } from './config/plugin.config';
import { agentRoutes } from './modules/agent/agent.routes';
import { aiRoutes } from './modules/ai/ai.routes';
import { analyticsRoutes } from './modules/analytics/analytics.routes';
import { authRoutes } from './modules/auth/auth.routes';
import { budgetRoutes } from './modules/budgets/budgets.routes';
import { expensesRoutes } from './modules/expenses/expenses.routes';
import { healthcheckRoutes } from './modules/healthcheck/healthcheckRoutes';
import { reflectionRoutes } from './modules/reflection/reflection.routes';
import { shopDevRoutes } from './modules/shop/shop.dev.routes';
import { shopRoutes } from './modules/shop/shop.routes';
import { userRoutes } from './modules/user/user.routes';
import authPlugin from './plugins/auth';
import errorHandlerPlugin from './plugins/error-handler';
import prismaPlugin from './plugins/prisma';

export async function buildApp(opts?: FastifyServerOptions) {
  const app = Fastify({
    logger: envToLogger[env.NODE_ENV] ?? true,
    ...opts,
  }).withTypeProvider<ZodTypeProvider>();

  // Add schema validator and serializer
  app.setValidatorCompiler(validatorCompiler);
  app.setSerializerCompiler(serializerCompiler);

  // --- Plugins ---

  await app.register(cookiePlugin);
  await app.register(helmet);
  await app.register(fastifyRateLimit, { max: 100 });
  await app.register(cors, {
    origin: env.CORS_ORIGIN.split(',').map((o) => o.trim()),
    credentials: true,
  });
  await app.register(errorHandlerPlugin);
  await app.register(prismaPlugin);
  await app.register(authPlugin);

  // --- Swagger ---
  if (env.NODE_ENV !== 'production') {
    app.register(fastifySwagger, swaggerOpts);
    app.register(fastifySwaggerUI, { routePrefix: '/documentation' });
  }

  // --- Open Routes ---
  await app.register(authRoutes, { prefix: '/auth' });
  await app.register(healthcheckRoutes, { prefix: '/health' });

  // --- Protected Routes ---
  await app.register(async (api) => {
    api.addHook('onRoute', (route) => {
      route.schema ??= {};
      route.schema.security ??= [{ bearerAuth: [] }];
    });
    api.addHook('preHandler', app.authenticate);
    await api.register(userRoutes, { prefix: '/user' });
    await api.register(expensesRoutes, { prefix: '/expenses' });
    await api.register(categoriesRoutes, { prefix: '/categories' });
    await api.register(budgetRoutes, { prefix: '/budgets' });
    await api.register(analyticsRoutes, { prefix: '/analytics' });
    await api.register(reflectionRoutes, { prefix: '/reflection' });
    await api.register(shopRoutes, { prefix: '/shop' });
    if (env.NODE_ENV !== 'production') {
      await api.register(shopDevRoutes, { prefix: '/shop/dev' });
    }
    await api.register(aiRoutes, { prefix: '/ai' });
    await api.register(agentRoutes, { prefix: '/agent' });
  });

  return app;
}
