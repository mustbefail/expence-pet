import { z } from 'zod';

export const setBudgetSchema = z.object({
  amount: z.number().positive('Budget amount should be more than 0'),
  month: z.string().regex(/^\d{4}-\d{2}$/, 'Format: YYYY-MM'),
});

export type SetBudgetInput = z.infer<typeof setBudgetSchema>;

export const budgetSchema = z.object({
  id: z.uuid(),
  amount: z.coerce.string(),
  month: z.string(),
  createdAt: z.date(),
  updatedAt: z.date(),
});

export type Budget = z.infer<typeof budgetSchema>;

export const budgetSummarySchema = z.object({
  month: z.string(),
  budget: z.number(),
  spent: z.number(),
  activeDays: z.number().int(),
  daysInPeriod: z.number().int(),
  spendMultiplier: z.number(),
  honestyMultiplier: z.number(),
  monthlyPoints: z.number().int(),
  isFinal: z.boolean(),
});

export type BudgetSummary = z.infer<typeof budgetSummarySchema>;

export const settleResponseSchema = z.object({
  settled: z.array(z.object({ month: z.string(), points: z.number().int() })),
  newBalance: z.number().int().nonnegative(),
});

export type SettleResponse = z.infer<typeof settleResponseSchema>;
