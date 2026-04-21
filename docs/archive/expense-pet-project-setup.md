# Expense Pet — Пошаговая настройка проекта с нуля

## Порядок действий

```
Шаг 1:  Создать репозиторий + монорепо структура
Шаг 2:  Turborepo
Шаг 3:  packages/shared (Zod-схемы, типы)
Шаг 4:  apps/api (Fastify + TypeScript)
Шаг 5:  apps/web (Vite + React + TypeScript)
Шаг 6:  Docker Compose (PostgreSQL)
Шаг 7:  Prisma (ORM + миграции)
Шаг 8:  Biome (линтинг + форматирование)
Шаг 9:  Husky + lint-staged (pre-commit хуки)
Шаг 10: GitHub Actions CI
Шаг 11: Переменные окружения (.env)
Шаг 12: Первый запуск и проверка
```

---

## Шаг 1 — Репозиторий и корневая структура

### 1.1 Создать репо на GitHub

1. Зайди на github.com → New repository
2. Имя: `expense-pet`
3. Private (можешь позже сделать public)
4. Поставь галку: Add .gitignore → Node
5. Add README
6. Создать

### 1.2 Склонировать и настроить

```bash
git clone git@github.com:YOUR_USERNAME/expense-pet.git
cd expense-pet
```

### 1.3 Корневой package.json

```bash
# Удалить сгенерированный package.json если есть, создать свой
npm init -y
```

Заменить содержимое `package.json`:

```jsonc
{
  "name": "expense-pet",
  "private": true,
  "workspaces": [
    "apps/*",
    "packages/*"
  ],
  "scripts": {
    "dev": "turbo dev",
    "build": "turbo build",
    "test": "turbo test",
    "lint": "biome check .",
    "lint:fix": "biome check --fix .",
    "format": "biome format --write .",
    "typecheck": "turbo typecheck",
    "clean": "turbo clean && rm -rf node_modules",
    "prepare": "husky"
  },
  "engines": {
    "node": ">=24.0.0"
  }
}
```

### 1.4 Создать папки

```bash
mkdir -p apps/api/src
mkdir -p apps/web/src
mkdir -p packages/shared/src
mkdir -p .github/workflows
```

### 1.5 Корневой .gitignore

Замени содержимое `.gitignore`:

```gitignore
# Dependencies
node_modules/

# Build
dist/
.turbo/

# Environment
.env
.env.local
.env.*.local

# IDE
.vscode/settings.json
.idea/

# OS
.DS_Store
Thumbs.db

# Logs
*.log

# Test coverage
coverage/

# Prisma
apps/api/prisma/*.db
apps/api/generated/

# Playwright
playwright-report/
test-results/
```

### 1.6 Указать версию Node

Создай файл `.nvmrc` в корне:

```
25
```

Теперь если используешь nvm: `nvm use` автоматически выберет Node 25.

---

## Шаг 2 — Turborepo

### 2.1 Установить Turbo

```bash
npm install turbo --save-dev
```

### 2.2 Создать turbo.json

```jsonc
{
  "$schema": "https://turbo.build/schema.json",
  "tasks": {
    "build": {
      "dependsOn": ["^build"],
      "outputs": ["dist/**"]
    },
    "dev": {
      "persistent": true,
      "cache": false
    },
    "test": {
      "dependsOn": ["^build"]
    },
    "typecheck": {
      "dependsOn": ["^build"]
    },
    "clean": {
      "cache": false
    }
  }
}
```

**Что значат эти настройки:**
- `"dependsOn": ["^build"]` — перед build/test этого пакета, сначала собери зависимости (shared)
- `"persistent": true` — dev-сервер не завершается (watch mode)
- `"cache": false` — dev не кешируется (всегда свежий запуск)
- `"outputs": ["dist/**"]` — Turbo кеширует эти файлы между запусками

> **Примечание:** задача `lint` не объявлена в turbo — линтинг через Biome запускается из корня на весь проект (`biome check .`), а не через Turbo по пакетам.

---

## Шаг 3 — packages/shared

Общий пакет для Zod-схем, типов и утилит. Его импортируют и api, и web.

### 3.1 Инициализация

```bash
cd packages/shared
npm init -y
cd ../..
```

### 3.2 packages/shared/package.json

```jsonc
{
  "name": "@expense-pet/shared",
  "version": "0.0.1",
  "private": true,
  "exports": {
    ".": {
      "types": "./src/index.ts",
      "default": "./src/index.ts"
    }
  },
  "main": "./src/index.ts",
  "types": "./src/index.ts",
  "scripts": {
    "build": "tsc",
    "clean": "rm -rf dist",
    "typecheck": "tsc --noEmit"
  },
  "devDependencies": {
    "zod": "^4.3.6"
  }
}
```

> **Почему `main` указывает на `src/`, а не `dist/`:** в монорепо `tsx` (бэкенд) и `vite` (фронт) умеют импортировать TypeScript напрямую. Это избавляет от необходимости билдить shared перед каждым `npm run dev`. Билд (`tsc`) нужен только для проверки типов и при финальной сборке.

### 3.3 packages/shared/tsconfig.json

```jsonc
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "CommonJS",
    "moduleResolution": "node",
    "lib": ["ES2022"],
    "outDir": "./dist",
    "rootDir": "./src",
    "declaration": true,
    "declarationMap": true,
    "sourceMap": true,
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "resolveJsonModule": true
  },
  "include": ["src/**/*"],
  "exclude": ["node_modules", "dist"]
}
```

### 3.4 Первые файлы shared

```bash
mkdir -p packages/shared/src/schemas
mkdir -p packages/shared/src/types
touch packages/shared/src/index.ts
touch packages/shared/src/schemas/expense.ts
touch packages/shared/src/schemas/auth.ts
touch packages/shared/src/schemas/budget.ts
touch packages/shared/src/schemas/index.ts
touch packages/shared/src/types/index.ts
```

**packages/shared/src/schemas/expense.ts:**

```typescript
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
  month: z.string().regex(/^\d{4}-\d{2}$/).optional(),
  category: categorySchema.optional(),
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export type Category = z.infer<typeof categorySchema>;
export type CreateExpenseInput = z.infer<typeof createExpenseSchema>;
export type UpdateExpenseInput = z.infer<typeof updateExpenseSchema>;
export type ListExpensesQuery = z.infer<typeof listExpensesQuerySchema>;
```

**packages/shared/src/schemas/auth.ts:**

```typescript
import { z } from 'zod';

export const registerSchema = z.object({
  email: z.string().email('Некорректный email'),
  password: z.string().min(8, 'Минимум 8 символов'),
  name: z.string().min(1, 'Имя обязательно').max(50),
});

export const loginSchema = z.object({
  email: z.string().email('Некорректный email'),
  password: z.string().min(1, 'Введите пароль'),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
```

**packages/shared/src/schemas/budget.ts:**

```typescript
import { z } from 'zod';

export const setBudgetSchema = z.object({
  amount: z.number().positive('Бюджет должен быть больше 0'),
  month: z.string().regex(/^\d{4}-\d{2}$/, 'Формат: YYYY-MM'),
});

export type SetBudgetInput = z.infer<typeof setBudgetSchema>;
```

**packages/shared/src/schemas/index.ts:**

```typescript
export * from './expense';
export * from './auth';
export * from './budget';
```

**packages/shared/src/index.ts:**

```typescript
export * from './schemas';
```

---

## Шаг 4 — apps/api (Fastify + TypeScript)

### 4.1 Инициализация

```bash
cd apps/api
npm init -y
cd ../..
```

### 4.2 apps/api/package.json

```jsonc
{
  "name": "@expense-pet/api",
  "version": "0.0.1",
  "private": true,
  "scripts": {
    "dev": "tsx watch src/server.ts",
    "build": "tsc",
    "start": "node dist/server.js",
    "test": "vitest run",
    "test:watch": "vitest",
    "typecheck": "tsc --noEmit",
    "clean": "rm -rf dist",
    "db:migrate": "prisma migrate dev",
    "db:push": "prisma db push",
    "db:seed": "tsx prisma/seed.ts",
    "db:studio": "prisma studio"
  },
  "dependencies": {
    "@expense-pet/shared": "*",
    "@fastify/cors": "^11.2.0",
    "@fastify/jwt": "^10.0.0",
    "@prisma/client": "^7.4.0",
    "argon2": "^0.44.0",
    "fastify": "^5.7.4",
    "zod": "^4.3.6"
  },
  "devDependencies": {
    "@types/node": "^25.2.3",
    "prisma": "^7.4.0",
    "tsx": "^4.21.0",
    "typescript": "^5.9.3",
    "vitest": "^4.0.18"
  }
}
```

**Что тут за пакеты:**
- `tsx` — запускает TypeScript напрямую (замена ts-node, быстрее)
- `tsx watch` — перезапуск при изменении файлов (замена nodemon)
- `argon2` — хеширование паролей (безопаснее bcrypt)
- `@fastify/jwt` — JWT для Fastify
- `@fastify/cors` — CORS
- `prisma` — CLI для миграций (devDependency)
- `@prisma/client` — клиент БД (dependency)

### 4.3 apps/api/tsconfig.json

```jsonc
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "CommonJS",
    "moduleResolution": "node",
    "lib": ["ES2022"],
    "outDir": "./dist",
    "rootDir": "./src",
    "declaration": true,
    "sourceMap": true,
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "resolveJsonModule": true
  },
  "include": ["src/**/*"],
  "exclude": ["node_modules", "dist", "**/*.test.ts"]
}
```

### 4.4 Структура файлов API

```bash
# Создаём все папки и файлы
mkdir -p apps/api/src/{config,plugins,modules/{auth,expenses,budgets},shared}
mkdir -p apps/api/prisma

touch apps/api/src/app.ts
touch apps/api/src/server.ts
touch apps/api/src/config/env.ts
touch apps/api/src/plugins/prisma.ts
touch apps/api/src/plugins/auth.ts
touch apps/api/src/plugins/error-handler.ts
touch apps/api/src/shared/errors.ts
touch apps/api/src/shared/pagination.ts
touch apps/api/src/modules/auth/auth.routes.ts
touch apps/api/src/modules/auth/auth.service.ts
touch apps/api/src/modules/expenses/expenses.routes.ts
touch apps/api/src/modules/expenses/expenses.service.ts
touch apps/api/src/modules/budgets/budgets.routes.ts
touch apps/api/src/modules/budgets/budgets.service.ts
```

### 4.5 Начальный код API

**apps/api/src/config/env.ts:**

```typescript
import { z } from 'zod';

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().default(3000),
  DATABASE_URL: z.string().url(),
  JWT_SECRET: z.string().min(32),
  JWT_REFRESH_SECRET: z.string().min(32),
  CORS_ORIGIN: z.string().default('http://localhost:5173'),
});

export const env = envSchema.parse(process.env);
export type Env = z.infer<typeof envSchema>;
```

**apps/api/src/shared/errors.ts:**

```typescript
export class AppError extends Error {
  constructor(
    public statusCode: number,
    message: string,
    public code: string,
  ) {
    super(message);
    this.name = 'AppError';
  }
}

export class BadRequestError extends AppError {
  constructor(message = 'Некорректный запрос') {
    super(400, message, 'BAD_REQUEST');
  }
}

export class UnauthorizedError extends AppError {
  constructor(message = 'Не авторизован') {
    super(401, message, 'UNAUTHORIZED');
  }
}

export class ForbiddenError extends AppError {
  constructor(message = 'Нет доступа') {
    super(403, message, 'FORBIDDEN');
  }
}

export class NotFoundError extends AppError {
  constructor(message = 'Ресурс не найден') {
    super(404, message, 'NOT_FOUND');
  }
}

export class ConflictError extends AppError {
  constructor(message = 'Конфликт') {
    super(409, message, 'CONFLICT');
  }
}
```

**apps/api/src/plugins/error-handler.ts:**

```typescript
import { FastifyPluginAsync } from 'fastify';
import fp from 'fastify-plugin';
import { ZodError } from 'zod';
import { AppError } from '../shared/errors';

const errorHandlerPlugin: FastifyPluginAsync = async (app) => {
  app.setErrorHandler((error, request, reply) => {
    // Zod validation errors
    if (error instanceof ZodError) {
      return reply.status(400).send({
        error: 'VALIDATION_ERROR',
        message: 'Ошибка валидации',
        details: error.errors.map((e) => ({
          field: e.path.join('.'),
          message: e.message,
        })),
      });
    }

    // Our business errors
    if (error instanceof AppError) {
      return reply.status(error.statusCode).send({
        error: error.code,
        message: error.message,
      });
    }

    // Everything else → 500
    request.log.error(error);
    return reply.status(500).send({
      error: 'INTERNAL_ERROR',
      message: 'Внутренняя ошибка сервера',
    });
  });
};

export default fp(errorHandlerPlugin);
```

**apps/api/src/plugins/prisma.ts:**

```typescript
import { FastifyPluginAsync } from 'fastify';
import fp from 'fastify-plugin';
import { PrismaClient } from '../generated/prisma';

declare module 'fastify' {
  interface FastifyInstance {
    prisma: PrismaClient;
  }
}

const prismaPlugin: FastifyPluginAsync = async (app) => {
  const prisma = new PrismaClient({
    log: app.log.level === 'debug' ? ['query', 'info', 'warn', 'error'] : ['error'],
  });

  await prisma.$connect();

  app.decorate('prisma', prisma);

  app.addHook('onClose', async () => {
    await prisma.$disconnect();
  });
};

export default fp(prismaPlugin);
```

> **Важно:** В Prisma 7 с `output = "../generated/prisma"` в генераторе, импорт клиента идёт из `../generated/prisma`, а не из `@prisma/client`.

**apps/api/src/plugins/auth.ts:**

```typescript
import { FastifyPluginAsync, FastifyRequest } from 'fastify';
import fp from 'fastify-plugin';
import jwt from '@fastify/jwt';
import { env } from '../config/env';
import { UnauthorizedError } from '../shared/errors';

declare module 'fastify' {
  interface FastifyInstance {
    authenticate: (request: FastifyRequest) => Promise<void>;
  }
  interface FastifyRequest {
    userId: string;
  }
}

const authPlugin: FastifyPluginAsync = async (app) => {
  await app.register(jwt, {
    secret: env.JWT_SECRET,
    sign: { expiresIn: '15m' },
  });

  app.decorate('authenticate', async (request: FastifyRequest) => {
    try {
      const payload = await request.jwtVerify<{ sub: string }>();
      request.userId = payload.sub;
    } catch {
      throw new UnauthorizedError('Невалидный или истекший токен');
    }
  });
};

export default fp(authPlugin);
```

**apps/api/src/app.ts:**

```typescript
import Fastify, { FastifyServerOptions } from 'fastify';
import cors from '@fastify/cors';
import { env } from './config/env';
import prismaPlugin from './plugins/prisma';
import authPlugin from './plugins/auth';
import errorHandlerPlugin from './plugins/error-handler';

export async function buildApp(opts?: FastifyServerOptions) {
  const app = Fastify({
    logger: env.NODE_ENV !== 'test',
    ...opts,
  });

  // --- Plugins ---
  await app.register(cors, { origin: env.CORS_ORIGIN });
  await app.register(errorHandlerPlugin);
  await app.register(prismaPlugin);
  await app.register(authPlugin);

  // --- Routes ---
  // TODO: подключить модули
  // await app.register(authRoutes, { prefix: '/auth' });
  // await app.register(expenseRoutes, { prefix: '/expenses' });
  // await app.register(budgetRoutes, { prefix: '/budgets' });

  // --- Health check ---
  app.get('/health', async () => ({
    status: 'ok',
    timestamp: new Date().toISOString(),
  }));

  return app;
}
```

**apps/api/src/server.ts:**

```typescript
import { buildApp } from './app';
import { env } from './config/env';

async function main() {
  const app = await buildApp();

  await app.listen({ port: env.PORT, host: '0.0.0.0' });
  console.log(`🚀 Server running on http://localhost:${env.PORT}`);
}

main().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
```

### 4.6 Vitest конфиг для API

**apps/api/vitest.config.ts:**

```typescript
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    globals: true,
    environment: 'node',
    include: ['src/**/*.test.ts'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'lcov'],
      include: ['src/**/*.ts'],
      exclude: ['src/**/*.test.ts', 'src/server.ts'],
    },
  },
});
```

---

## Шаг 5 — apps/web (Vite + React + TypeScript)

### 5.1 Создать Vite-проект

```bash
# Из корня проекта
cd apps
npm create vite@latest web -- --template react-ts
cd ..
```

### 5.2 Обновить apps/web/package.json

Открой файл и поменяй `name` и добавь зависимости:

```jsonc
{
  "name": "@expense-pet/web",
  "private": true,
  "version": "0.0.1",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc -b && vite build",
    "preview": "vite preview",
    "test": "vitest run",
    "test:watch": "vitest",
    "typecheck": "tsc --noEmit",
    "clean": "rm -rf dist"
  },
  "dependencies": {
    "@expense-pet/shared": "*",
    "@hookform/resolvers": "^3.9.0",
    "@tanstack/react-query": "^5.60.0",
    "react": "^19.0.0",
    "react-dom": "^19.0.0",
    "react-hook-form": "^7.53.0",
    "react-router-dom": "^7.0.0",
    "zod": "^4.3.6"
  },
  "devDependencies": {
    "@testing-library/jest-dom": "^6.6.0",
    "@testing-library/react": "^16.0.0",
    "@testing-library/user-event": "^14.5.0",
    "@types/react": "^19.0.0",
    "@types/react-dom": "^19.0.0",
    "@vitejs/plugin-react": "^4.3.0",
    "jsdom": "^25.0.0",
    "typescript": "^5.6.0",
    "vite": "^6.0.0",
    "vitest": "^2.1.0"
  }
}
```

> **Примечание:** скрипт `lint` в пакетах не нужен — линтинг через Biome запускается из корня.

### 5.3 Структура папок фронта

```bash
# Удалить сгенерированные файлы
rm -rf apps/web/src/App.css apps/web/src/App.tsx apps/web/src/index.css

# Создать структуру
mkdir -p apps/web/src/{app,pages/{auth,dashboard,expenses,settings},features/{auth/{components},expenses/{components}},shared/{ui,hooks,lib,layouts}}

touch apps/web/src/app/App.tsx
touch apps/web/src/app/router.tsx
touch apps/web/src/app/providers.tsx
touch apps/web/src/shared/lib/http-client.ts
touch apps/web/src/shared/lib/format.ts
touch apps/web/src/shared/layouts/MainLayout.tsx
touch apps/web/src/shared/layouts/AuthLayout.tsx
```

### 5.4 Начальные файлы фронта

**apps/web/src/main.tsx** (обновить существующий):

```tsx
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './app/App';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
```

**apps/web/src/app/providers.tsx:**

```tsx
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter } from 'react-router-dom';
import { ReactNode, useState } from 'react';

export function Providers({ children }: { children: ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 5 * 60 * 1000, // 5 минут — данные считаются свежими
            retry: 1,
          },
        },
      }),
  );

  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>{children}</BrowserRouter>
    </QueryClientProvider>
  );
}
```

**apps/web/src/app/App.tsx:**

```tsx
import { Providers } from './providers';
import { AppRouter } from './router';

export function App() {
  return (
    <Providers>
      <AppRouter />
    </Providers>
  );
}
```

**apps/web/src/app/router.tsx:**

```tsx
import { Routes, Route } from 'react-router-dom';

function DashboardPage() {
  return <h1>Dashboard</h1>;
}

function LoginPage() {
  return <h1>Login</h1>;
}

export function AppRouter() {
  return (
    <Routes>
      <Route path="/" element={<DashboardPage />} />
      <Route path="/login" element={<LoginPage />} />
    </Routes>
  );
}
```

### 5.5 Vitest конфиг для Web

**apps/web/vitest.config.ts:**

```typescript
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  test: {
    globals: true,
    environment: 'jsdom',
    include: ['src/**/*.test.{ts,tsx}'],
    setupFiles: ['./src/test-setup.ts'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'lcov'],
      include: ['src/**/*.{ts,tsx}'],
      exclude: ['src/**/*.test.{ts,tsx}', 'src/main.tsx'],
    },
  },
});
```

**apps/web/src/test-setup.ts:**

```typescript
import '@testing-library/jest-dom';
```

---

## Шаг 6 — Docker Compose (PostgreSQL)

### 6.1 docker-compose.yml (в корне)

```yaml
services:
  postgres:
    image: postgres:16-alpine
    container_name: expense-pet-db
    restart: unless-stopped
    ports:
      - "5432:5432"
    environment:
      POSTGRES_USER: expense_pet
      POSTGRES_PASSWORD: local_password
      POSTGRES_DB: expense_pet
    volumes:
      - pgdata:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U expense_pet"]
      interval: 5s
      timeout: 5s
      retries: 5

volumes:
  pgdata:
```

### 6.2 Проверить что Docker установлен

```bash
docker --version   # Должен показать версию
docker compose version  # Docker Compose v2

# Если не установлен:
# Mac: https://docs.docker.com/desktop/install/mac-install/
# Windows: https://docs.docker.com/desktop/install/windows-install/
# Linux: https://docs.docker.com/engine/install/
```

### 6.3 Запустить PostgreSQL

```bash
docker compose up -d

# Проверить что работает:
docker compose ps
# Должен показать expense-pet-db с состоянием "running (healthy)"

# Подключиться для проверки:
docker compose exec postgres psql -U expense_pet -c "SELECT 1;"
```

---

## Шаг 7 — Prisma 7 (ORM)

### 7.1 Инициализировать Prisma

```bash
cd apps/api
npx prisma init
cd ../..
```

Это создаст:
- `apps/api/prisma/schema.prisma`
- `apps/api/prisma.config.ts` — конфигурация datasource (новинка Prisma 7)
- обновит `.env`

### 7.2 prisma.config.ts

В Prisma 7 URL базы данных вынесен из `schema.prisma` в отдельный конфиг-файл. Проверь содержимое **apps/api/prisma.config.ts:**

```typescript
import 'dotenv/config';
import { defineConfig, env } from 'prisma/config';

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: {
    path: 'prisma/migrations',
  },
  datasource: {
    url: env('DATABASE_URL'),
  },
});
```

> **Важно:** В отличие от Prisma 6 и ранее, `url` больше не указывается в блоке `datasource db` внутри `schema.prisma`. Вся конфигурация подключения — в `prisma.config.ts`.

### 7.3 Prisma schema

Замени содержимое **apps/api/prisma/schema.prisma:**

```prisma
generator client {
  provider = "prisma-client-js"
  output   = "../generated/prisma"
}

datasource db {
  provider = "postgresql"
}

model User {
  id           String    @id @default(uuid())
  email        String    @unique
  passwordHash String    @map("password_hash")
  name         String
  createdAt    DateTime  @default(now()) @map("created_at")
  updatedAt    DateTime  @updatedAt @map("updated_at")

  expenses     Expense[]
  budgets      Budget[]

  @@map("users")
}

model Expense {
  id          String   @id @default(uuid())
  userId      String   @map("user_id")
  amount      Decimal  @db.Decimal(10, 2)
  category    String
  description String?
  date        DateTime @db.Date
  createdAt   DateTime @default(now()) @map("created_at")
  updatedAt   DateTime @updatedAt @map("updated_at")

  user        User     @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@index([userId, date])
  @@index([userId, category])
  @@map("expenses")
}

model Budget {
  id        String   @id @default(uuid())
  userId    String   @map("user_id")
  amount    Decimal  @db.Decimal(10, 2)
  month     String   // формат: "2025-01", валидация через Zod
  createdAt DateTime @default(now()) @map("created_at")
  updatedAt DateTime @updatedAt @map("updated_at")

  user      User     @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@unique([userId, month])
  @@map("budgets")
}
```

**Что изменилось по сравнению со старыми версиями Prisma:**
- `datasource db` — **без `url`**, он задаётся в `prisma.config.ts`
- `output = "../generated/prisma"` — Prisma 7 по умолчанию генерирует клиент в указанную папку (не в `node_modules`)

**Почему `@map`:** TypeScript будет использовать camelCase (`userId`),
а в PostgreSQL колонки будут snake_case (`user_id`). Стандартная конвенция.

### 7.4 Первая миграция

```bash
cd apps/api

# Создать миграцию
npx prisma migrate dev --name init

# Сгенерировать клиент (migrate dev уже делает generate, но можно явно)
npx prisma generate

cd ../..
```

### 7.5 Проверить что таблицы созданы

```bash
# Открыть Prisma Studio (веб-интерфейс для БД)
cd apps/api
npx prisma studio
# Откроется http://localhost:5555 — увидишь таблицы users, expenses, budgets
```

---

## Шаг 8 — Biome (линтинг + форматирование)

Biome — единый инструмент для линтинга и форматирования. Заменяет ESLint + Prettier одним быстрым инструментом.

### 8.1 Установить (в корне)

```bash
npm install -D @biomejs/biome
```

### 8.2 Инициализировать конфиг

```bash
npx @biomejs/biome init
```

### 8.3 Настроить biome.json

Замени содержимое **biome.json** (в корне):

```jsonc
{
  "$schema": "./node_modules/@biomejs/biome/configuration_schema.json",
  "vcs": {
    "enabled": true,
    "clientKind": "git",
    "useIgnoreFile": true
  },
  "files": {
    "includes": [
      "**",
      "!dist",
      "!.turbo",
      "!**/generated",
      "!coverage",
      "!apps/api/prisma/migrations",
      "!*.gen.ts"
    ],
    "ignoreUnknown": true
  },
  "formatter": {
    "enabled": true,
    "indentStyle": "space",
    "indentWidth": 2,
    "lineWidth": 100
  },
  "linter": {
    "enabled": true,
    "rules": {
      "recommended": true,
      "complexity": {
        "noExcessiveCognitiveComplexity": {
          "level": "warn",
          "options": { "maxAllowedComplexity": 15 }
        }
      },
      "correctness": {
        "noUnusedVariables": "warn",
        "noUnusedImports": "warn",
        "useExhaustiveDependencies": "warn"
      },
      "suspicious": {
        "noExplicitAny": "warn",
        "noConsole": {
          "level": "warn",
          "options": {
            "allow": ["warn", "error", "info"]
          }
        }
      },
      "style": {
        "useConst": "error",
        "noNonNullAssertion": "warn",
        "useImportType": "warn"
      }
    }
  },
  "javascript": {
    "formatter": {
      "quoteStyle": "single",
      "trailingCommas": "all",
      "semicolons": "always",
      "arrowParentheses": "always"
    }
  },
  "json": {
    "formatter": {
      "trailingCommas": "none"
    }
  },
  "assist": {
    "actions": {
      "source": {
        "useSortedProperties": "on",
        "organizeImports": "on"
      }
    }
  },
  "overrides": [
    {
      "includes": ["**/*.test.ts", "**/*.test.tsx", "**/*.spec.ts"],
      "linter": {
        "rules": {
          "suspicious": {
            "noExplicitAny": "off"
          }
        }
      }
    }
  ]
}
```

**Что делает Biome:**
- **Форматирование** — single quotes, semicolons, 2-space indent, 100 char width (те же правила что были у Prettier)
- **Линтинг** — recommended rules + кастомные (noConsole, noExplicitAny, noUnusedVars, useImportType)
- **Assist** — автоматическая сортировка импортов и свойств объектов (секция `assist`, не `organizeImports` как в Biome 1)
- **VCS** — уважает `.gitignore` (`vcs.useIgnoreFile: true`)
- **Один инструмент** вместо ESLint + Prettier + eslint-config-prettier + все плагины

**Особенности Biome 2 (отличия от Biome 1):**
- Нет `files.ignore` — исключения через `!` паттерны в `files.includes`
- Нет `organizeImports` — вместо него `assist.actions.source.organizeImports`
- `$schema` — лучше ссылаться на локальный `./node_modules/@biomejs/biome/configuration_schema.json` (обновляется с пакетом)

### 8.4 Скрипты уже настроены

```bash
# Из корня
npm run lint        # Проверить без исправлений
npm run lint:fix    # Проверить + автофикс
npm run format      # Форматирование
```

---

## Шаг 9 — Husky + lint-staged

### 9.1 Установить

```bash
npm install -D husky lint-staged
```

### 9.2 Инициализировать Husky

```bash
npx husky init
```

Это создаст папку `.husky/` и файл `.husky/pre-commit`.

### 9.3 Настроить pre-commit hook

Замени содержимое **.husky/pre-commit:**

```bash
npx lint-staged
```

### 9.4 Настроить lint-staged

Добавь в корневой **package.json:**

```jsonc
{
  "lint-staged": {
    "*.{ts,tsx,js,jsx,json,jsonc,css}": [
      "biome check --fix --no-errors-on-unmatched"
    ],
    "*.md": [
      "biome format --write --no-errors-on-unmatched"
    ]
  }
}
```

> **Отличие от ESLint+Prettier:** одна команда `biome check --fix` заменяет `eslint --fix` + `prettier --write`. Флаг `--no-errors-on-unmatched` нужен, чтобы Biome не падал если в staged-файлах нет подходящих.

### 9.5 Проверить

```bash
# Сделай изменение в любом .ts файле и закоммить:
git add .
git commit -m "chore: initial project setup"

# Должен отработать lint-staged: biome check --fix
# Если ошибки линтинга — коммит не пройдёт (это и есть цель)
```

---

## Шаг 10 — GitHub Actions CI

### 10.1 Создать workflow

**.github/workflows/ci.yml:**

```yaml
name: CI

on:
  push:
    branches: [main, dev]
  pull_request:
    branches: [main, dev]

# Cancel in-progress runs for the same branch
concurrency:
  group: ${{ github.workflow }}-${{ github.ref }}
  cancel-in-progress: true

jobs:
  ci:
    name: Lint, Typecheck, Test, Build
    runs-on: ubuntu-latest

    services:
      postgres:
        image: postgres:16-alpine
        env:
          POSTGRES_USER: test
          POSTGRES_PASSWORD: test
          POSTGRES_DB: test
        ports:
          - 5432:5432
        options: >-
          --health-cmd pg_isready
          --health-interval 10s
          --health-timeout 5s
          --health-retries 5

    steps:
      - name: Checkout
        uses: actions/checkout@v4

      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: 25
          cache: 'npm'

      - name: Install dependencies
        run: npm ci

      - name: Generate Prisma Client
        run: cd apps/api && npx prisma generate

      - name: Run migrations
        run: cd apps/api && npx prisma migrate deploy
        env:
          DATABASE_URL: postgresql://test:test@localhost:5432/test

      - name: Lint (Biome)
        run: npm run lint

      - name: Typecheck
        run: npm run typecheck

      - name: Test
        run: npm run test
        env:
          DATABASE_URL: postgresql://test:test@localhost:5432/test
          JWT_SECRET: test-secret-that-is-at-least-32-chars-long
          JWT_REFRESH_SECRET: test-refresh-secret-at-least-32-chars
          NODE_ENV: test

      - name: Build
        run: npm run build
```

### 10.2 Branch protection (после первого push)

1. GitHub → Settings → Branches → Add rule
2. Branch name pattern: `main`
3. Включить:
   - ✅ Require a pull request before merging
   - ✅ Require status checks to pass → выбрать "CI"
   - ✅ Require branches to be up to date before merging
4. Save changes

Теперь прямой push в main заблокирован. Только через PR + зелёный CI.

---

## Шаг 11 — Переменные окружения

### 11.1 Файл .env.example (коммитится в Git)

```bash
# Database
DATABASE_URL=postgresql://expense_pet:local_password@localhost:5432/expense_pet

# Auth
JWT_SECRET=change-me-in-production-must-be-32-chars
JWT_REFRESH_SECRET=change-me-too-in-production-32-chars

# Server
PORT=3000
NODE_ENV=development

# Frontend
VITE_API_URL=http://localhost:3000
```

### 11.2 Создать .env из примера

```bash
cp .env.example .env

# Также для API конкретно (prisma.config.ts использует dotenv)
cp .env.example apps/api/.env
```

### 11.3 Убедиться что .env в .gitignore

Проверь что в `.gitignore` есть:

```
.env
.env.local
.env.*.local
```

---

## Шаг 12 — Первый запуск и проверка

### 12.1 Установить все зависимости

```bash
# Из корня
npm install
```

Это установит зависимости для всех workspaces (root, api, web, shared).

> **Примечание:** пакет `@expense-pet/shared` экспортирует исходники напрямую (`"main": "./src/index.ts"`), поэтому предварительный билд shared **не нужен** — `tsx` и `vite` подхватывают `.ts` файлы как есть.

### 12.2 Запустить всё

```bash
# Терминал 1: PostgreSQL (если ещё не запущен)
docker compose up -d

# Терминал 2: Dev-серверы (фронт + бэк одновременно)
npm run dev
```

Turbo запустит:
- `apps/api` → Fastify на `http://localhost:3000`
- `apps/web` → Vite на `http://localhost:5173`

### 12.3 Проверить

```bash
# API health check
curl http://localhost:3000/health
# Ответ: {"status":"ok","timestamp":"2025-..."}

# Фронт
# Открой http://localhost:5173 в браузере → увидишь "Dashboard"
```

### 12.4 Первый коммит

```bash
git add .
git commit -m "chore: initial monorepo setup

- Turborepo with workspaces
- apps/api: Fastify + TypeScript + Prisma 7
- apps/web: Vite + React + TypeScript
- packages/shared: Zod v4 schemas
- Docker Compose for PostgreSQL
- Biome (linting + formatting) + Husky
- GitHub Actions CI"

git push origin main
```

---

## Чеклист: всё работает?

```
[ ] npm install — без ошибок
[ ] docker compose up -d — PostgreSQL стартует
[ ] npx prisma migrate dev — миграции проходят (в apps/api)
[ ] npm run dev — оба сервера запускаются
[ ] curl localhost:3000/health — отвечает ok
[ ] localhost:5173 — страница открывается
[ ] npm run lint — Biome без ошибок
[ ] npm run typecheck — без ошибок
[ ] npm run build — собирается
[ ] git commit — husky + lint-staged отрабатывают
[ ] GitHub Actions — CI проходит зелёным
```

**Если все 11 пунктов — ✅, проект настроен. Можно писать фичи.**

---

## Что дальше

Настройка завершена. Следующий шаг — реализация Этапа 0 (фичи):

1. Auth модуль (register / login / refresh / logout)
2. Expenses CRUD (create / read / update / delete)
3. Фронт: формы, список трат, фильтры
4. Первые тесты

Это уже про код, не про инфраструктуру. Фундамент заложен.
