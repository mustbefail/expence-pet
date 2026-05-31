import {
  buyItemResponse,
  buyItemSchema,
  equipItemResponse,
  equipItemSchema,
  inventoryResponse,
  shopCatalogResponse,
  shopItemSchema,
} from '@expense-pet/shared';
import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod';
import { z } from 'zod';
import { ShopRepository } from './shop.repository';
import { ShopService } from './shop.service';

export const shopRoutes: FastifyPluginAsyncZod = async (app) => {
  const repository = new ShopRepository(app.prisma);
  const service = new ShopService(repository);

  app.get('/items', { schema: { response: { 200: shopCatalogResponse } } }, async (request) => {
    const result = await service.catalog();
    app.log.info(`Retrieved ${result.items.length} shop items for user ${request.userId}`);
    return result;
  });

  app.get(
    '/items/:id',
    {
      schema: {
        params: z.object({ id: z.string().min(1) }),
        response: { 200: z.object({ item: shopItemSchema }) },
      },
    },
    async (request) => {
      const item = await service.item(request.params.id);
      app.log.info(`Retrieved shop item ${request.params.id} for user ${request.userId}`);
      return { item };
    },
  );

  app.get('/inventory', { schema: { response: { 200: inventoryResponse } } }, async (request) => {
    const result = await service.inventory(request.userId);
    app.log.info(`Retrieved ${result.items.length} inventory items for user ${request.userId}`);
    return result;
  });

  app.post(
    '/buy',
    { schema: { body: buyItemSchema, response: { 200: buyItemResponse } } },
    async (request) => {
      return service.buy(request.userId, request.body.itemId);
    },
  );

  app.patch(
    '/equip',
    { schema: { body: equipItemSchema, response: { 200: equipItemResponse } } },
    async (request) => {
      return service.equip(request.userId, request.body.itemId, request.body.equip);
    },
  );
};
