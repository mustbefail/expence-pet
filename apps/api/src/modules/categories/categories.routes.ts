import { categorySchema, createCategorySchema, updateCategorySchema } from '@expense-pet/shared';
import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod';
import { z } from 'zod';
import { CategoriesRepository } from '@/modules/categories/categories.repository';
import { CategoriesService } from '@/modules/categories/categories.service';
import { paramsSchema } from '@/shared/schema';

// `userId` is the source of truth for ownership; `isDefault` is exposed as a derived
// field (userId === null) so the API contract stays stable for web/mobile clients.
const toCategoryDto = (c: {
  id: number;
  title: string;
  userId: string | null;
  isBase: boolean;
}) => ({
  id: c.id,
  title: c.title,
  isDefault: c.userId === null,
  isBase: c.isBase,
});

const categoryResponse = z.object({ category: categorySchema });
const categoriesResponse = z.object({ categories: z.array(categorySchema) });

const updateCategoryOpts = {
  schema: {
    params: paramsSchema,
    body: updateCategorySchema,
    response: { 200: categoryResponse },
  },
};

const deleteCategoryOpts = {
  schema: {
    params: paramsSchema,
    response: { 200: categoryResponse },
  },
};

export const categoriesRoutes: FastifyPluginAsyncZod = async (app) => {
  const repository = new CategoriesRepository(app.prisma);
  const service = new CategoriesService(repository);
  app.get('/all', { schema: { response: { 200: categoriesResponse } } }, async ({ userId }) => ({
    categories: (await service.all(userId)).map(toCategoryDto),
  }));
  app.post(
    '/',
    { schema: { body: createCategorySchema, response: { 200: categoryResponse } } },
    async ({ userId, body }) => ({
      category: toCategoryDto(await service.create(userId, body)),
    }),
  );
  app.put('/:id', updateCategoryOpts, async ({ userId, params, body }) => ({
    category: toCategoryDto(await service.update(userId, Number(params.id), body)),
  }));
  app.delete('/:id', deleteCategoryOpts, async ({ userId, params }) => ({
    category: toCategoryDto(await service.delete(userId, Number(params.id))),
  }));
};
