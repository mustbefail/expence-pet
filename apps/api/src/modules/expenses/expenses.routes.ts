import {
  createExpenseSchema,
  listExpensesQuerySchema,
  updateExpenseSchema,
} from '@expense-pet/shared';
import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod';
import { z } from 'zod';
import { ExpensesService } from './expenses.service';

const paramsSchema = z.object({
  id: z.string(),
});

export const expensesRoutes: FastifyPluginAsyncZod = async (app) => {
  const service = new ExpensesService(app.prisma);

  app.get(
    '/',
    {
      schema: {
        querystring: listExpensesQuerySchema,
      },
    },
    async (request) => await service.list(request.userId, request.query),
  );

  app.get('/:id', { schema: { params: paramsSchema } }, async (request) => {
    return await service.getById(request.userId, request.params.id);
  });

  app.post('/', { schema: { body: createExpenseSchema } }, async (request) => {
    return await service.create(request.userId, request.body);
  });
  app.put(
    '/:id',
    {
      schema: {
        body: updateExpenseSchema,
        params: paramsSchema,
      },
    },
    async (request) => {
      return await service.update(request.userId, request.params.id, request.body);
    },
  );
  app.delete('/:id', { schema: { params: paramsSchema } }, async (request) => {
    return await service.delete(request.userId, request.params.id);
  });
};
