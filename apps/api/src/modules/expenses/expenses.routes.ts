import {
  createExpenseSchema,
  expenseSchema,
  listExpensesQuerySchema,
  updateExpenseSchema,
} from '@expense-pet/shared';
import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod';
import { z } from 'zod';
import { paramsSchema } from '@/shared/schema';
import { ExpensesService } from './expenses.service';

const paginationMeta = z.object({
  page: z.number(),
  limit: z.number(),
  total: z.number(),
  totalPages: z.number(),
  hasNext: z.boolean(),
  hasPrev: z.boolean(),
});

const expenseResponse = z.object({ expense: expenseSchema });
const expensesListResponse = z.object({
  expenses: z.array(expenseSchema),
  pagination: paginationMeta,
});

export const expensesRoutes: FastifyPluginAsyncZod = async (app) => {
  const service = new ExpensesService(app.prisma);

  app.get(
    '/',
    { schema: { querystring: listExpensesQuerySchema, response: { 200: expensesListResponse } } },
    async (request) => {
      const { expenses, pagination } = await service.list(request.userId, request.query);
      app.log.info(`Retrieved ${expenses.length} expenses for user ${request.userId}`);
      return { expenses, pagination };
    },
  );

  app.get(
    '/:id',
    { schema: { params: paramsSchema, response: { 200: expenseResponse } } },
    async (request) => {
      const expense = await service.getById(request.userId, request.params.id);
      app.log.info(`Retrieved expense with ID ${expense.id} for user ${request.userId}`);
      return { expense };
    },
  );

  app.post(
    '/',
    { schema: { body: createExpenseSchema, response: { 200: expenseResponse } } },
    async (request) => {
      const expense = await service.create(request.userId, request.body);
      app.log.info(`Created expense with ID ${expense.id} for user ${request.userId}`);
      return { expense };
    },
  );
  app.put(
    '/:id',
    {
      schema: {
        body: updateExpenseSchema,
        params: paramsSchema,
        response: { 200: expenseResponse },
      },
    },
    async (request) => {
      const expense = await service.update(request.userId, request.params.id, request.body);
      app.log.info(`Updated expense with ID ${request.params.id} for user ${request.userId}`);
      return { expense };
    },
  );
  app.delete(
    '/:id',
    { schema: { params: paramsSchema, response: { 200: expenseResponse } } },
    async (request) => {
      const expense = await service.delete(request.userId, request.params.id);
      app.log.info(`Deleted expense with ID ${request.params.id} for user ${request.userId}`);
      return { expense };
    },
  );
};
