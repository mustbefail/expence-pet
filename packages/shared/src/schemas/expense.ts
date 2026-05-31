import { z } from 'zod';
import { expenseImpressionEnum } from './reflection';
import { paginationMeta } from './utils';

export const expenseSchema = z.object({
  id: z.string(),
  amount: z.coerce.string(),
  description: z.string().nullable(),
  date: z.date(),
  category: z.object({ id: z.number(), title: z.string() }),
  impression: expenseImpressionEnum.nullable(),
});

export const createExpenseSchema = z.object({
  amount: z.number().positive('Amount must be positive').max(99999999.99, 'Amount too large'),
  categoryId: z.number(),
  description: z.string().max(200).optional(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Format: YYYY-MM-DD'),
  impression: expenseImpressionEnum.optional(),
});

export const updateExpenseSchema = createExpenseSchema.partial();

export const listExpensesQuerySchema = z.object({
  month: z
    .string()
    .regex(/^\d{4}-\d{2}$/)
    .optional(),
  categoriesId: z
    .union([z.array(z.coerce.number()), z.coerce.number().transform((v) => [v])])
    .optional(),
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export const expensesList = z.object({
  expenses: z.array(expenseSchema),
  pagination: paginationMeta,
});

export type Expense = z.infer<typeof expenseSchema>;
export type CreateExpenseInput = z.infer<typeof createExpenseSchema>;
export type UpdateExpenseInput = z.infer<typeof updateExpenseSchema>;
export type ListExpensesQuery = z.infer<typeof listExpensesQuerySchema>;
export type ExpensesList = z.infer<typeof expensesList>;
