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

const repositoryContent = `import type { PrismaClient } from '@/prisma/client';

export class ${pascal}Repository {
  constructor(private prisma: PrismaClient) {}

  async findAll() {
    return this.prisma.$transaction([]);
  }
}
`;

const serviceContent = `import type { ${pascal}Repository } from './${name}.repository';

export class ${pascal}Service {
  constructor(private repository: ${pascal}Repository) {}

  async getAll() {
    return this.repository.findAll();
  }
}
`;

const routesContent = `import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod';
import { ${pascal}Repository } from './${name}.repository';
import { ${pascal}Service } from './${name}.service';

export const ${camel}Routes: FastifyPluginAsyncZod = async (app) => {
  const repository = new ${pascal}Repository(app.prisma);
  const service = new ${pascal}Service(repository);

  app.get('/all', async () => service.getAll());
  app.get('/:id', async () => ({}));
  app.post('/', async () => ({}));
  app.put('/:id', async () => ({}));
  app.delete('/:id', async () => ({}));
};
`;

const testContent = `import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { ${pascal}Repository } from '../${name}.repository';
import { ${pascal}Service } from '../${name}.service';

const mockFindAll = vi.fn();
const mockRepository = { findAll: mockFindAll } as unknown as ${pascal}Repository;

describe('${pascal}Service', () => {
  let service: ${pascal}Service;

  beforeEach(() => {
    vi.clearAllMocks();
    service = new ${pascal}Service(mockRepository);
  });

  describe('getAll', () => {
    it('delegates to the repository', async () => {
      mockFindAll.mockResolvedValue([]);

      const result = await service.getAll();

      expect(mockFindAll).toHaveBeenCalled();
      expect(result).toEqual([]);
    });
  });
});
`;

writeFileSync(join(modulesDir, `${name}.repository.ts`), repositoryContent);
writeFileSync(join(modulesDir, `${name}.service.ts`), serviceContent);
writeFileSync(join(modulesDir, `${name}.routes.ts`), routesContent);
writeFileSync(join(testsDir, `${name}.service.test.ts`), testContent);

console.info(`Module "${name}" created:`);
console.info(`  src/modules/${name}/${name}.repository.ts`);
console.info(`  src/modules/${name}/${name}.routes.ts`);
console.info(`  src/modules/${name}/${name}.service.ts`);
console.info(`  src/modules/${name}/__tests__/${name}.service.test.ts`);
