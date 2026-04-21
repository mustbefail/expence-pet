import { z } from 'zod';

export const setBudgetSchema = z.object({
  amount: z.number().positive('Budget amount should be more than 0'),
  month: z.string().regex(/^\d{4}-\d{2}$/, 'Format: YYYY-MM'),
});

export type SetBudgetInput = z.infer<typeof setBudgetSchema>;

export const budgetSchema = z.object({
  id: z.uuid(),
  amount: z.coerce.string(), // Prisma Decimal → string (як в expenseSchema)
  month: z.string(),
  createdAt: z.date(),
  updatedAt: z.date(),
});

export type Budget = z.infer<typeof budgetSchema>;
