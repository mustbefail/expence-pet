import {
  analyticsActivityResponse,
  analyticsCategoriesResponse,
  analyticsRegretResponse,
  analyticsSummary,
  analyticsTrendsResponse,
} from '@expense-pet/shared';
import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod';
import { z } from 'zod';
import { monthRangeUTC } from '@/shared/utils';
import { AnalyticsRepository } from './analytics.repository';
import { AnalyticsService } from './analytics.service';

const monthQuerySchema = z.object({
  month: z.string().regex(/^\d{4}-\d{2}$/, 'Format: YYYY-MM'),
});

const activityQuerySchema = z.object({
  from: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Format: YYYY-MM-DD'),
  to: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Format: YYYY-MM-DD'),
});

const trendsQuerySchema = z.object({
  from: z
    .string()
    .regex(/^\d{4}-\d{2}$/, 'Format: YYYY-MM')
    .optional(),
  to: z
    .string()
    .regex(/^\d{4}-\d{2}$/, 'Format: YYYY-MM')
    .optional(),
});

export const analyticsRoutes: FastifyPluginAsyncZod = async (app) => {
  const repository = new AnalyticsRepository(app.prisma);
  const service = new AnalyticsService(repository);

  app.get(
    '/categories',
    { schema: { querystring: monthQuerySchema, response: { 200: analyticsCategoriesResponse } } },
    async (request) => {
      const categories = await service.categories(request.userId, request.query.month);
      return { categories };
    },
  );

  app.get(
    '/activity',
    { schema: { querystring: activityQuerySchema, response: { 200: analyticsActivityResponse } } },
    async (request) => {
      const { from, to } = request.query;
      const activity = await service.activity(request.userId, new Date(from), new Date(to));
      return { activity };
    },
  );

  app.get(
    '/trends',
    { schema: { querystring: trendsQuerySchema, response: { 200: analyticsTrendsResponse } } },
    async (request) => {
      const { from, to } = request.query;
      const now = new Date();
      const year = now.getUTCFullYear();
      const month = now.getUTCMonth();
      const fromDate = from ? monthRangeUTC(from).gte : new Date(Date.UTC(year, month - 5, 1));
      const toDate = to ? monthRangeUTC(to).lt : new Date(Date.UTC(year, month + 1, 1));
      const trends = await service.trends(request.userId, fromDate, toDate);
      return { trends };
    },
  );

  app.get(
    '/regret',
    { schema: { querystring: trendsQuerySchema, response: { 200: analyticsRegretResponse } } },
    async (request) => {
      const { from, to } = request.query;
      const now = new Date();
      const year = now.getUTCFullYear();
      const month = now.getUTCMonth();
      const fromDate = from ? monthRangeUTC(from).gte : new Date(Date.UTC(year, month - 5, 1));
      const toDate = to ? monthRangeUTC(to).lt : new Date(Date.UTC(year, month + 1, 1));
      return service.regret(request.userId, fromDate, toDate);
    },
  );

  app.get(
    '/summary',
    { schema: { querystring: monthQuerySchema, response: { 200: analyticsSummary } } },
    async (request) => {
      return service.summary(request.userId, request.query.month);
    },
  );
};
