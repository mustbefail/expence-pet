import { z } from 'zod';

export const categorySchema = z.object({
  id: z.number(),
  title: z.string(),
  isDefault: z.boolean(),
  isBase: z.boolean(),
});

export const createCategorySchema = z.object({
  title: z.string().min(1).max(100),
});

export const updateCategorySchema = createCategorySchema;

export type Category = z.infer<typeof categorySchema>;
export type CreateCategoryInput = z.infer<typeof createCategorySchema>;
export type UpdateCategoryInput = z.infer<typeof updateCategorySchema>;
