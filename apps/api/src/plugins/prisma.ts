import { PrismaPg } from '@prisma/adapter-pg';
import type { FastifyPluginAsync } from 'fastify';
import fp from 'fastify-plugin';
import { PrismaClient } from '../../generated/prisma/client';

declare module 'fastify' {
  interface FastifyInstance {
    prisma: PrismaClient;
  }
}

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new TypeError('DATABASE_URL must be defined in .env');
}

const adapter = new PrismaPg({ connectionString });

const prismaPlugin: FastifyPluginAsync = async (app) => {
  const prisma = new PrismaClient({
    adapter,
    log: app.log.level === 'debug' ? ['query', 'info', 'warn', 'error'] : ['error'],
  });

  await prisma.$connect();

  app.decorate('prisma', prisma);

  app.addHook('onClose', async () => {
    await prisma.$disconnect();
  });
};

export default fp(prismaPlugin);
