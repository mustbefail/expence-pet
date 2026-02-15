import { z } from 'zod';

export const CATEGORIES = [
  'food',
  'transport',
  'entertainment',
  'shopping',
  'bills',
  'health',
  'other',
] as const;

export const categorySchema = z.enum(CATEGORIES);

export const createExpenseSchema = z.object({
  amount: z.number().positive('Сумма должна быть больше 0'),
  category: categorySchema,
  description: z.string().max(200).optional(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Формат: YYYY-MM-DD'),
});

export const updateExpenseSchema = createExpenseSchema.partial();

export const listExpensesQuerySchema = z.object({
  month: z
    .string()
    .regex(/^\d{4}-\d{2}$/)
    .optional(),
  category: categorySchema.optional(),
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export type Category = z.infer<typeof categorySchema>;
export type CreateExpenseInput = z.infer<typeof createExpenseSchema>;
export type UpdateExpenseInput = z.infer<typeof updateExpenseSchema>;
export type ListExpensesQuery = z.infer<typeof listExpensesQuerySchema>;
