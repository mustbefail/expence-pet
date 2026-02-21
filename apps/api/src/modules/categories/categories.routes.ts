import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod';

export const categoriesRoutes: FastifyPluginAsyncZod = async (app) => {
  app.get('/all', async () => ({}));
  app.get('/:id', async () => ({}));
  app.post('/', async () => ({}));
  app.put('/:id', async () => ({}));
  app.delete('/:id', async () => ({}));
};
