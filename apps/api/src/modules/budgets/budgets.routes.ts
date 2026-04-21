import { budgetSchema, setBudgetSchema } from '@expense-pet/shared';
import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod';
import { z } from 'zod';
import { BudgetsService } from './budgets.service';

const monthParamsSchema = z.object({
  month: z.string().regex(/^\d{4}-\d{2}$/, 'Format: YYYY-MM'),
});

const budgetResponse = z.object({ budget: budgetSchema });
const budgetNullableResponse = z.object({ budget: budgetSchema.nullable() });
const budgetsResponse = z.object({ budgets: z.array(budgetSchema) });

export const budgetRoutes: FastifyPluginAsyncZod = async (app) => {
  const service = new BudgetsService(app.prisma);

  // GET /budgets/current — бюджет за поточний місяць (або null)
  app.get(
    '/current',
    { schema: { response: { 200: budgetNullableResponse } } },
    async (request) => {
      const budget = await service.getCurrent(request.userId);
      return { budget };
    },
  );

  // GET /budgets — список всіх бюджетів
  app.get('/', { schema: { response: { 200: budgetsResponse } } }, async (request) => {
    const budgets = await service.list(request.userId);
    return { budgets };
  });

  // GET /budgets/:month — бюджет за місяць (YYYY-MM)
  app.get(
    '/:month',
    { schema: { params: monthParamsSchema, response: { 200: budgetResponse } } },
    async (request) => {
      const budget = await service.getByMonth(request.userId, request.params.month);
      return { budget };
    },
  );

  // PUT /budgets — встановити або оновити бюджет (upsert за month)
  app.put(
    '/',
    { schema: { body: setBudgetSchema, response: { 200: budgetResponse } } },
    async (request) => {
      const budget = await service.set(request.userId, request.body);
      return { budget };
    },
  );

  // DELETE /budgets/:month — видалити бюджет
  app.delete(
    '/:month',
    { schema: { params: monthParamsSchema, response: { 200: budgetResponse } } },
    async (request) => {
      const budget = await service.delete(request.userId, request.params.month);
      return { budget };
    },
  );
};
