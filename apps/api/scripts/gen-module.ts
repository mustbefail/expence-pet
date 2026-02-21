import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const name = process.argv[2];

if (!name) {
  console.error('Usage: npm run gen:module <name>');
  console.error('Example: npm run gen:module expenses');
  process.exit(1);
}

const toPascalCase = (str: string) =>
  str
    .split(/[-_]/)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join('');

const toCamelCase = (str: string) => {
  const pascal = toPascalCase(str);
  return pascal.charAt(0).toLowerCase() + pascal.slice(1);
};

const pascal = toPascalCase(name);
const camel = toCamelCase(name);

const modulesDir = join(process.cwd(), 'src/modules', name);
const testsDir = join(modulesDir, '__tests__');

if (existsSync(modulesDir)) {
  console.error(`Module "${name}" already exists at ${modulesDir}`);
  process.exit(1);
}

mkdirSync(testsDir, { recursive: true });

const routesContent = `import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod';
import { ${pascal}Service } from './${name}.service';

export const ${camel}Routes: FastifyPluginAsyncZod = async (app) => {
  const service = new ${pascal}Service(app.prisma);

  app.get('/all', async () => ({}));
  app.get('/:id', async () => ({}));
  app.post('/', async () => ({}));
  app.put('/:id', async () => ({}));
  app.delete('/:id', async () => ({}));
};
`;

const serviceContent = `import type { PrismaClient } from '@prisma/client';

export class ${pascal}Service {
  constructor(private prisma: PrismaClient) {}

  create() {}

  update() {}

  delete() {}

  getAll() {}

  getById() {}
}
`;

const testContent = `import { beforeEach, describe, it } from 'vitest';
import type { PrismaClient } from '@prisma/client';
import { ${pascal}Service } from '../${name}.service';

const mockPrisma = {} as unknown as PrismaClient;

describe('${pascal}Service', () => {
  let service: ${pascal}Service;

  beforeEach(() => {
    service = new ${pascal}Service(mockPrisma);
  });

  describe('getAll', () => {
    it('', () => {});
  });
});
`;

writeFileSync(join(modulesDir, `${name}.routes.ts`), routesContent);
writeFileSync(join(modulesDir, `${name}.service.ts`), serviceContent);
writeFileSync(join(testsDir, `${name}.service.test.ts`), testContent);

console.info(`Module "${name}" created:`);
console.info(`  src/modules/${name}/${name}.routes.ts`);
console.info(`  src/modules/${name}/${name}.service.ts`);
console.info(`  src/modules/${name}/__tests__/${name}.service.test.ts`);
