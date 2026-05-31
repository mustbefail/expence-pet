import { z } from 'zod';

export const analyticsCategory = z.object({
  categoryId: z.number(),
  title: z.string(),
  total: z.coerce.string(),
  pct: z.number(),
});

export const analyticsCategoriesResponse = z.object({
  categories: z.array(analyticsCategory),
});

export const analyticsActivity = z.object({
  date: z.string(),
  count: z.number(),
  total: z.coerce.string(),
});

export const analyticsActivityResponse = z.object({
  activity: z.array(analyticsActivity),
});

export const analyticsTrend = z.object({
  month: z.string(),
  spent: z.coerce.string(),
  budget: z.coerce.string().nullable(),
});

export const analyticsTrendsResponse = z.object({
  trends: z.array(analyticsTrend),
});

export const analyticsSummary = z.object({
  totalSpent: z.coerce.string(),
  expenseCount: z.number(),
  topCategory: z
    .object({
      categoryId: z.number(),
      title: z.string(),
    })
    .nullable(),
  daysActive: z.number(),
});

export const regretCellSchema = z.object({
  regretPct: z.number(),
  regretTotal: z.coerce.string(),
  answeredTotal: z.coerce.string(),
});

export const analyticsRegretRow = z.object({
  categoryId: z.number(),
  title: z.string(),
  cells: z.record(z.string(), regretCellSchema),
});

export const analyticsRegretResponse = z.object({
  months: z.array(z.string()),
  rows: z.array(analyticsRegretRow),
});

export type AnalyticsCategory = z.infer<typeof analyticsCategory>;
export type AnalyticsCategoriesResponse = z.infer<typeof analyticsCategoriesResponse>;
export type AnalyticsActivity = z.infer<typeof analyticsActivity>;
export type AnalyticsActivityResponse = z.infer<typeof analyticsActivityResponse>;
export type AnalyticsTrend = z.infer<typeof analyticsTrend>;
export type AnalyticsTrendsResponse = z.infer<typeof analyticsTrendsResponse>;
export type AnalyticsSummary = z.infer<typeof analyticsSummary>;
export type AnalyticsRegret = z.infer<typeof analyticsRegretResponse>;
