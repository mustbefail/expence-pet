import {
  budgetSchema,
  budgetSummarySchema,
  setBudgetSchema,
  settleResponseSchema,
} from '@expense-pet/shared';
import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod';
import { z } from 'zod';
import { BudgetsRepository } from './budgets.repository';
import { BudgetsService } from './budgets.service';

const monthParamsSchema = z.object({
  month: z.string().regex(/^\d{4}-\d{2}$/, 'Format: YYYY-MM'),
});

const budgetResponse = z.object({ budget: budgetSchema });
const budgetNullableResponse = z.object({ budget: budgetSchema.nullable() });
const budgetsResponse = z.object({ budgets: z.array(budgetSchema) });
const summaryResponse = z.object({ summary: budgetSummarySchema.nullable() });

export const budgetRoutes: FastifyPluginAsyncZod = async (app) => {
  const repository = new BudgetsRepository(app.prisma);
  const service = new BudgetsService(repository);

  app.get(
    '/current',
    { schema: { response: { 200: budgetNullableResponse } } },
    async (request) => {
      const budget = await service.getCurrent(request.userId);
      return { budget };
    },
  );

  app.get('/', { schema: { response: { 200: budgetsResponse } } }, async (request) => {
    const budgets = await service.list(request.userId);
    return { budgets };
  });

  app.get(
    '/:month/summary',
    { schema: { params: monthParamsSchema, response: { 200: summaryResponse } } },
    async (request) => {
      const summary = await service.computeSummary(request.userId, request.params.month);
      return { summary };
    },
  );

  app.get(
    '/:month',
    { schema: { params: monthParamsSchema, response: { 200: budgetResponse } } },
    async (request) => {
      const budget = await service.getByMonth(request.userId, request.params.month);
      return { budget };
    },
  );

  app.put(
    '/',
    { schema: { body: setBudgetSchema, response: { 200: budgetResponse } } },
    async (request) => {
      const budget = await service.set(request.userId, request.body);
      return { budget };
    },
  );

  app.delete(
    '/:month',
    { schema: { params: monthParamsSchema, response: { 200: budgetResponse } } },
    async (request) => {
      const budget = await service.delete(request.userId, request.params.month);
      return { budget };
    },
  );

  app.post('/settle', { schema: { response: { 200: settleResponseSchema } } }, async (request) => {
    return service.settleCompletedMonths(request.userId);
  });
};
