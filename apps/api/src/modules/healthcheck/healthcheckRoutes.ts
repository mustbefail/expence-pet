import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod';

export const healthcheckRoutes: FastifyPluginAsyncZod = async (app) => {
  app.get('/', async () => ({
    status: 'ok',
    timestamp: new Date().toISOString(),
  }));
};
