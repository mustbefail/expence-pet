import { z } from 'zod';

export const setBudgetSchema = z.object({
  amount: z.number().positive('Budget amount should be more than 0'),
  month: z.string().regex(/^\d{4}-\d{2}$/, 'Format: YYYY-MM'),
});

export type SetBudgetInput = z.infer<typeof setBudgetSchema>;
