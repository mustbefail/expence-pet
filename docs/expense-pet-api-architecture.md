# Архитектура API — практический гайд для Expense Pet

## Главный принцип

API — это контракт между фронтом и бэком. Хороший API: предсказуемый (клиент знает
чего ожидать), консистентный (одинаковые паттерны везде), и тестируемый (логика
не размазана по роутам).

---

## 1) Структура проекта: слои

Самая частая ошибка новичков — засунуть всё в роут-хендлер: валидацию, бизнес-логику,
запросы к БД, форматирование ответа. Через месяц такой хендлер на 200 строк
невозможно тестировать и менять.

Вместо этого — три слоя:

```
Запрос от клиента
        │
        ▼
┌─────────────────┐
│   Route (Controller)  │  ← Принимает HTTP, валидирует вход, вызывает сервис,
│                       │    форматирует ответ, ставит статус-код.
│                       │    Не содержит бизнес-логики.
└───────┬───────────────┘
        │
        ▼
┌─────────────────┐
│   Service        │  ← Бизнес-логика. «Создать трату», «Рассчитать очки».
│                  │    Не знает про HTTP (нет req/res).
│                  │    Может вызывать другие сервисы.
└───────┬──────────┘
        │
        ▼
┌─────────────────┐
│   Repository     │  ← Работа с БД. Prisma-вызовы.
│   (или напрямую  │    Можно заменить на другую БД не трогая сервисы.
│    Prisma в      │    Для MVP — сервис может работать с Prisma напрямую,
│    сервисе)      │    без отдельного repository-слоя.
└──────────────────┘
```

### Для MVP — упрощённый вариант (2 слоя)

На старте отдельный repository-слой — overkill. Prisma и так абстрагирует БД.
Начни с двух слоёв: Route → Service (с Prisma внутри). Добавишь repository
когда/если понадобится (спойлер: для пет-проекта скорее всего не понадобится).

### Структура папок

```
apps/api/src/
├── app.ts                    # Создание Fastify-инстанса, подключение плагинов
├── server.ts                 # Запуск сервера (listen)
├── plugins/                  # Fastify-плагины
│   ├── auth.ts               # JWT-декоратор, хук авторизации
│   ├── cors.ts
│   ├── prisma.ts             # Prisma-клиент как декоратор
│   └── error-handler.ts
├── modules/                  # Бизнес-модули (по домену, не по типу файла!)
│   ├── auth/
│   │   ├── auth.routes.ts
│   │   ├── auth.service.ts
│   │   ├── auth.schemas.ts   # Zod-схемы для валидации
│   │   └── auth.errors.ts    # Кастомные ошибки модуля
│   ├── expenses/
│   │   ├── expenses.routes.ts
│   │   ├── expenses.service.ts
│   │   ├── expenses.schemas.ts
│   │   └── __tests__/
│   │       ├── expenses.service.test.ts
│   │       └── expenses.routes.test.ts
│   ├── budgets/
│   │   ├── budgets.routes.ts
│   │   ├── budgets.service.ts
│   │   └── budgets.schemas.ts
│   ├── dailies/
│   ├── reflections/
│   ├── shop/
│   └── analytics/
├── shared/                   # Общие утилиты бэкенда
│   ├── errors.ts             # Базовые классы ошибок
│   ├── pagination.ts         # Хелперы пагинации
│   └── date-utils.ts
└── config/
    └── env.ts                # Типизированные env-переменные
```

**Почему по домену (modules/expenses), а не по типу (routes/, services/)?**
Когда ты работаешь над тратами — все файлы рядом. Не нужно прыгать между
5 папками, чтобы изменить одну фичу.

---

## 2) Роуты: тонкие, предсказуемые

Роут делает ровно 4 вещи:
1. Принимает и валидирует входные данные
2. Вызывает сервис
3. Форматирует ответ
4. Возвращает правильный HTTP-статус

```typescript
// modules/expenses/expenses.routes.ts
import { type FastifyPluginAsyncZod } from 'fastify-type-provider-zod';
import { ExpenseService } from './expenses.service';
import {
  createExpenseSchema,
  updateExpenseSchema,
  listExpensesQuerySchema,
} from '@expense-pet/shared;

// Тип FastifyPluginAsyncZod (не FastifyPluginAsync) — даёт типизацию из схем
export const expenseRoutes: FastifyPluginAsyncZod = async (app) => {
  const service = new ExpenseService(app.prisma);

  // GET /expenses?month=2025-01&category=food&page=1&limit=20
  // (префикс /expenses задаётся при регистрации в app.ts)
  app.get('/', {
    schema: { querystring: listExpensesQuerySchema },  // ← схема, не .parse()
    preHandler: [app.authenticate],
  }, async (request, reply) => {
    // request.query типизирован автоматически из listExpensesQuerySchema
    // Fastify провалидировал ДО входа в хендлер
    const result = await service.list(request.userId, request.query);
    return reply.status(200).send(result);
  });

  // GET /expenses/:id
  app.get('/:id', {
    preHandler: [app.authenticate],
  }, async (request, reply) => {
    const { id } = request.params as { id: string };
    const expense = await service.getById(request.userId, id);
    return reply.status(200).send(expense);
  });

  // POST /expenses
  app.post('/', {
    schema: { body: createExpenseSchema },
    preHandler: [app.authenticate],
  }, async (request, reply) => {
    // request.body типизирован и провалидирован — никакого .parse()
    const expense = await service.create(request.userId, request.body);
    return reply.status(201).send(expense);
  });

  // PUT /expenses/:id  (полное обновление)
  app.put('/:id', {
    schema: { body: updateExpenseSchema },
    preHandler: [app.authenticate],
  }, async (request, reply) => {
    const { id } = request.params as { id: string };
    const expense = await service.update(request.userId, id, request.body);
    return reply.status(200).send(expense);
  });

  // DELETE /expenses/:id
  app.delete('/:id', {
    preHandler: [app.authenticate],
  }, async (request, reply) => {
    const { id } = request.params as { id: string };
    await service.delete(request.userId, id);
    return reply.status(204).send();
  });
};
```

### REST-конвенции (придерживайся везде одинаково)

```
GET    /expenses          → список (с фильтрами и пагинацией)
GET    /expenses/:id      → один ресурс
POST   /expenses          → создать
PUT    /expenses/:id      → обновить (полностью)
PATCH  /expenses/:id      → обновить (частично) — можешь не делать в MVP
DELETE /expenses/:id      → удалить

GET    /budgets/current    → текущий бюджет
POST   /budgets            → создать/обновить бюджет

GET    /dailies/today      → сегодняшний дейлик
POST   /dailies/:id/complete → выполнить дейлик

GET    /analytics/summary?period=2025-01  → сводка
```

### Именование: существительные, не глаголы

```
✅ POST /expenses              (создать трату)
❌ POST /createExpense

✅ POST /dailies/:id/complete  (действие над ресурсом — исключение, ок)
❌ POST /completeDailyQuest

✅ GET  /analytics/summary
❌ GET  /getAnalyticsSummary
```

---

## 3) Сервисы: вся логика здесь

Сервис не знает про HTTP. Не принимает `request`, не ставит `status`. Принимает
типизированные данные, возвращает типизированный результат или кидает ошибку.

```typescript
// modules/expenses/expenses.service.ts
import { PrismaClient, Expense } from '@prisma/client';
import { CreateExpenseInput, UpdateExpenseInput, ListExpensesQuery } from './expenses.schemas';
import { NotFoundError, ForbiddenError } from '../../shared/errors';

export class ExpenseService {
  constructor(private prisma: PrismaClient) {}

  async list(userId: string, query: ListExpensesQuery) {
    const { month, category, page = 1, limit = 20 } = query;

    const where = {
      userId,
      ...(category && { category }),
      ...(month && {
        date: {
          gte: new Date(`${month}-01`),
          lt: new Date(nextMonth(month)),
        },
      }),
    };

    const [expenses, total] = await Promise.all([
      this.prisma.expense.findMany({
        where,
        orderBy: { date: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.expense.count({ where }),
    ]);

    return {
      data: expenses,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async getById(userId: string, id: string): Promise<Expense> {
    const expense = await this.prisma.expense.findUnique({ where: { id } });

    if (!expense) {
      throw new NotFoundError('Трата не найдена');
    }

    if (expense.userId !== userId) {
      throw new ForbiddenError('Нет доступа к этой трате');
    }

    return expense;
  }

  async create(userId: string, data: CreateExpenseInput): Promise<Expense> {
    return this.prisma.expense.create({
      data: {
        ...data,
        userId,
        date: new Date(data.date),
      },
    });
  }

  async update(userId: string, id: string, data: UpdateExpenseInput): Promise<Expense> {
    // Сначала проверяем что трата существует и принадлежит юзеру
    await this.getById(userId, id);

    return this.prisma.expense.update({
      where: { id },
      data: {
        ...data,
        ...(data.date && { date: new Date(data.date) }),
        updatedAt: new Date(),
      },
    });
  }

  async delete(userId: string, id: string): Promise<void> {
    await this.getById(userId, id);
    await this.prisma.expense.delete({ where: { id } });
  }
}
```

**Почему это лучше, чем писать всё в роуте:**
- Тестируешь бизнес-логику без HTTP: `new ExpenseService(prismaMock).create(...)`.
- Сервис можно вызвать из другого сервиса: `BudgetService` вызывает `ExpenseService.list()`.
- Если захочешь tRPC — просто вызовешь тот же сервис из tRPC-процедуры вместо роута.

---

## 4) Валидация: Zod + `fastify-type-provider-zod`

Схемы живут в `packages/shared` — один источник правды для фронта и бэка.
Валидация подключена через `fastify-type-provider-zod`: Fastify проверяет входные
данные **до** вызова хендлера, а `request.body` / `request.query` становятся
типизированными автоматически.

### Настройка в `app.ts` (один раз)

```typescript
import { serializerCompiler, validatorCompiler } from 'fastify-type-provider-zod';

export async function buildApp(opts?: FastifyServerOptions) {
  const app = Fastify({ ... });

  // Подключить ДО регистрации роутов
  app.setValidatorCompiler(validatorCompiler);
  app.setSerializerCompiler(serializerCompiler);

  // ... плагины и роуты
}
```

### Схемы в `packages/shared`

```typescript
// packages/shared/src/schemas/expense.ts
import { z } from 'zod';

export const CATEGORIES = [
  'food', 'transport', 'entertainment',
  'shopping', 'bills', 'health', 'other',
] as const;

export const categorySchema = z.enum(CATEGORIES);

export const createExpenseSchema = z.object({
  amount: z.number().positive('Amount must be positive'),
  category: categorySchema,
  description: z.string().max(200).optional(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Format: YYYY-MM-DD'),
});

export const updateExpenseSchema = createExpenseSchema.partial();
// partial() — все поля становятся опциональными

export const listExpensesQuerySchema = z.object({
  month: z.string().regex(/^\d{4}-\d{2}$/).optional(),
  category: categorySchema.optional(),
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

// Инферированные типы — переиспользуются в сервисах и на фронте
export type Category = z.infer<typeof categorySchema>;
export type CreateExpenseInput = z.infer<typeof createExpenseSchema>;
export type UpdateExpenseInput = z.infer<typeof updateExpenseSchema>;
export type ListExpensesQuery = z.infer<typeof listExpensesQuerySchema>;
```

### Использование в роуте

```typescript
import { createExpenseSchema, listExpensesQuerySchema } from '@expense-pet/shared';

app.post('/', {
  schema: { body: createExpenseSchema },  // ← объявляем схему
}, async (request, reply) => {
  // request.body уже провалидирован и типизирован — .parse() не нужен
  const expense = await service.create(request.userId, request.body);
  return reply.status(201).send(expense);
});
```

**Важный момент: `z.coerce`**
Query-параметры всегда приходят как строки. `?page=2` → `"2"`, не `2`.
`z.coerce.number()` автоматически конвертирует строку в число.

### Что происходит при ошибке валидации

При невалидных данных Fastify возвращает ошибку **до** входа в хендлер.
Error handler ловит её через `hasZodFastifySchemaValidationErrors` (не `instanceof ZodError`):

```typescript
// plugins/error-handler.ts
import { hasZodFastifySchemaValidationErrors } from 'fastify-type-provider-zod';

if (hasZodFastifySchemaValidationErrors(err)) {
  return reply.code(400).send({
    error: 'VALIDATION_ERROR',
    message: 'Validation error',
    details: err.validation.map((issue) => ({
      field: issue.instancePath.replace(/^\//, '').replaceAll('/', '.'),
      message: issue.message ?? 'Invalid value',
    })),
  });
}
```

---

## 5) Обработка ошибок: единая система

### Кастомные классы ошибок

```typescript
// shared/errors.ts

export class AppError extends Error {
  constructor(
    public statusCode: number,
    message: string,
    public code: string,     // машиночитаемый код для фронта
  ) {
    super(message);
    this.name = 'AppError';
  }
}

export class NotFoundError extends AppError {
  constructor(message = 'Ресурс не найден') {
    super(404, message, 'NOT_FOUND');
  }
}

export class ForbiddenError extends AppError {
  constructor(message = 'Нет доступа') {
    super(403, message, 'FORBIDDEN');
  }
}

export class UnauthorizedError extends AppError {
  constructor(message = 'Не авторизован') {
    super(401, message, 'UNAUTHORIZED');
  }
}

export class ConflictError extends AppError {
  constructor(message = 'Конфликт') {
    super(409, message, 'CONFLICT');
  }
}

export class BadRequestError extends AppError {
  constructor(message = 'Некорректный запрос') {
    super(400, message, 'BAD_REQUEST');
  }
}
```

### Глобальный error handler (Fastify plugin)

```typescript
// plugins/error-handler.ts
import { FastifyPluginAsync } from 'fastify';
import { ZodError } from 'zod';
import { AppError } from '../shared/errors';

export const errorHandler: FastifyPluginAsync = async (app) => {
  app.setErrorHandler((error, request, reply) => {

    // Ошибки валидации Zod
    if (error instanceof ZodError) {
      return reply.status(400).send({
        error: 'VALIDATION_ERROR',
        message: 'Ошибка валидации',
        details: error.errors.map(e => ({
          field: e.path.join('.'),
          message: e.message,
        })),
      });
    }

    // Наши бизнес-ошибки
    if (error instanceof AppError) {
      return reply.status(error.statusCode).send({
        error: error.code,
        message: error.message,
      });
    }

    // Всё остальное — 500, без деталей наружу
    request.log.error(error);  // логируем полный stack trace
    return reply.status(500).send({
      error: 'INTERNAL_ERROR',
      message: 'Внутренняя ошибка сервера',
    });
  });
};
```

### Формат ответов об ошибках (всегда одинаковый)

```jsonc
// Успешный ответ — данные напрямую
{ "id": "...", "amount": 150, "category": "food" }

// Успешный список — с пагинацией
{
  "data": [...],
  "pagination": { "page": 1, "limit": 20, "total": 47, "totalPages": 3 }
}

// Ошибка — всегда одна структура
{
  "error": "VALIDATION_ERROR",           // машиночитаемый код
  "message": "Ошибка валидации",         // человекочитаемое сообщение
  "details": [                            // опционально, для валидации
    { "field": "amount", "message": "Сумма должна быть положительной" }
  ]
}

// Другие ошибки
{ "error": "NOT_FOUND", "message": "Трата не найдена" }
{ "error": "UNAUTHORIZED", "message": "Не авторизован" }
{ "error": "FORBIDDEN", "message": "Нет доступа к этой трате" }
```

**Почему `error` код важен:** фронт не парсит `message` для логики. Фронт делает
`if (error.error === 'NOT_FOUND')` — надёжно, не ломается от смены текста.

---

## 6) Аутентификация: JWT + middleware

### Fastify plugin для auth

```typescript
// plugins/auth.ts
import { FastifyPluginAsync, FastifyRequest } from 'fastify';
import fp from 'fastify-plugin';
import jwt from '@fastify/jwt';

declare module 'fastify' {
  interface FastifyInstance {
    authenticate: (request: FastifyRequest) => Promise<void>;
  }
  interface FastifyRequest {
    userId: string;
  }
}

const authPlugin: FastifyPluginAsync = async (app) => {
  // Регистрируем JWT
  await app.register(jwt, {
    secret: app.config.JWT_SECRET,
  });

  // Декоратор — функция проверки авторизации
  app.decorate('authenticate', async (request: FastifyRequest) => {
    try {
      const payload = await request.jwtVerify<{ sub: string }>();
      request.userId = payload.sub;
    } catch {
      throw new UnauthorizedError('Невалидный или истекший токен');
    }
  });
};

// fp() — чтобы декораторы были доступны в дочерних плагинах
export default fp(authPlugin);
```

### Использование в роутах

```typescript
// Защищённый роут — добавляем preHandler
app.get('/expenses', {
  preHandler: [app.authenticate],  // ← одна строка
}, async (request) => {
  // request.userId уже доступен и типизирован
  return service.list(request.userId, query);
});

// Публичный роут — просто не добавляем preHandler
app.post('/auth/login', async (request) => {
  // ...
});
```

---

## 7) Пагинация: один паттерн везде

```typescript
// shared/pagination.ts
import { z } from 'zod';

// Переиспользуемая схема для query-параметров
export const paginationSchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export type PaginationQuery = z.infer<typeof paginationSchema>;

// Хелпер для формирования ответа
export function paginate<T>(data: T[], total: number, query: PaginationQuery) {
  return {
    data,
    pagination: {
      page: query.page,
      limit: query.limit,
      total,
      totalPages: Math.ceil(total / query.limit),
      hasNext: query.page * query.limit < total,
      hasPrev: query.page > 1,
    },
  };
}
```

```typescript
// Использование в сервисе:
async list(userId: string, query: ListExpensesQuery) {
  const { page, limit, ...filters } = query;

  const [expenses, total] = await Promise.all([
    this.prisma.expense.findMany({
      where: { userId, ...this.buildFilters(filters) },
      orderBy: { date: 'desc' },
      skip: (page - 1) * limit,
      take: limit,
    }),
    this.prisma.expense.count({
      where: { userId, ...this.buildFilters(filters) },
    }),
  ]);

  return paginate(expenses, total, { page, limit });
}
```

---

## 8) Конфигурация: типизированные env

```typescript
// config/env.ts
import { z } from 'zod';

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().default(3000),
  DATABASE_URL: z.string().url(),
  JWT_SECRET: z.string().min(32),
  JWT_REFRESH_SECRET: z.string().min(32),
  CORS_ORIGIN: z.string().default('http://localhost:5173'),
});

// Валидация при старте — если чего-то нет, сервер не запустится
export const env = envSchema.parse(process.env);

export type Env = z.infer<typeof envSchema>;
```

```typescript
// app.ts — использование
import { env } from './config/env';

app.listen({ port: env.PORT, host: '0.0.0.0' });
// env.PORT — number, не string. TypeScript знает.
```

**Почему важно:** без этого ты получишь `undefined` в рантайме через 3 часа дебага.
С Zod — ошибка при старте с чётким сообщением: «JWT_SECRET is required».

---

## 9) Сборка приложения: порядок инициализации

```typescript
// app.ts
import Fastify from 'fastify';
import cors from '@fastify/cors';
import { env } from './config/env';
import prismaPlugin from './plugins/prisma';
import authPlugin from './plugins/auth';
import { errorHandler } from './plugins/error-handler';
import { expenseRoutes } from './modules/expenses/expenses.routes';
import { authRoutes } from './modules/auth/auth.routes';
import { budgetRoutes } from './modules/budgets/budgets.routes';

export async function buildApp(opts = {}) {
  const app = Fastify({
    logger: env.NODE_ENV !== 'test',  // логи выключены в тестах
    ...opts,
  });

  // 1. Инфраструктурные плагины
  await app.register(cors, { origin: env.CORS_ORIGIN });
  await app.register(prismaPlugin);
  await app.register(errorHandler);

  // 2. Auth (зависит от JWT, но до роутов)
  await app.register(authPlugin);

  // 3. Роуты (каждый модуль — отдельный префикс)
  await app.register(authRoutes, { prefix: '/auth' });
  await app.register(expenseRoutes, { prefix: '/expenses' });
  await app.register(budgetRoutes, { prefix: '/budgets' });

  // 4. Health check
  app.get('/health', async () => ({ status: 'ok', timestamp: new Date() }));

  return app;
}
```

```typescript
// server.ts
import { buildApp } from './app';
import { env } from './config/env';

async function main() {
  const app = await buildApp();

  await app.listen({ port: env.PORT, host: '0.0.0.0' });
  console.log(`Server running on port ${env.PORT}`);
}

main().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
```

**Почему `buildApp` отдельно от `server.ts`:**
В тестах ты вызываешь `buildApp({ testing: true })` без `listen()` —
и используешь `app.inject()` для HTTP-запросов без реального порта.

---

## 10) Антипаттерны (чего не делать)

### ❌ Бизнес-логика в роуте

```typescript
// ПЛОХО
app.post('/expenses', async (request, reply) => {
  const data = request.body;
  if (data.amount <= 0) throw new Error('bad');
  const expense = await prisma.expense.create({ data: { ...data, userId: request.userId } });
  const budget = await prisma.budget.findFirst({ where: { userId: request.userId } });
  if (expense.amount > budget.amount * 0.3) {
    // триггерить рефлексию...
    // 50 строк логики...
  }
  return expense;
});
```

```typescript
// ХОРОШО — роут тонкий, логика в сервисе
app.post('/expenses', { preHandler: [app.authenticate] }, async (request, reply) => {
  const data = createExpenseSchema.parse(request.body);
  const expense = await expenseService.create(request.userId, data);
  return reply.status(201).send(expense);
});
```

### ❌ Хардкод строк и статусов

```typescript
// ПЛОХО
if (expense.category === 'food') { ... }
reply.status(200).send({ status: 'error', msg: 'not found' });

// ХОРОШО
if (expense.category === Category.FOOD) { ... }  // enum
throw new NotFoundError('Трата не найдена');       // error handler сделает остальное
```

### ❌ Prisma напрямую в роуте

```typescript
// ПЛОХО — нетестируемо, логика размазана
app.get('/analytics/summary', async (request) => {
  const result = await prisma.expense.groupBy({
    by: ['category'],
    where: { userId: request.userId },
    _sum: { amount: true },
  });
  return result;
});

// ХОРОШО — сервис инкапсулирует запрос
app.get('/analytics/summary', async (request) => {
  return analyticsService.getMonthlySummary(request.userId, query);
});
```

### ❌ Возвращать лишние данные

```typescript
// ПЛОХО — отдаёшь passwordHash клиенту
return await prisma.user.findUnique({ where: { id } });

// ХОРОШО — явно выбираешь поля
return await prisma.user.findUnique({
  where: { id },
  select: { id: true, email: true, name: true, createdAt: true },
});
```

### ❌ N+1 запросы

```typescript
// ПЛОХО — 1 запрос на список + N запросов на категории
const expenses = await prisma.expense.findMany({ where: { userId } });
for (const e of expenses) {
  e.categoryName = await prisma.category.findUnique({ where: { id: e.categoriesId } });
}

// ХОРОШО — один запрос с include
const expenses = await prisma.expense.findMany({
  where: { userId },
  include: { category: true },
});
```

---

## 11) Чеклист перед каждым новым эндпоинтом

Прежде чем писать код нового роута, ответь на эти вопросы:

- [ ] Какой HTTP-метод и URL? (следует ли REST-конвенциям?)
- [ ] Какие входные данные? (Zod-схема написана?)
- [ ] Нужна ли авторизация?
- [ ] Какие ошибки возможны? (404, 403, 400, 409?)
- [ ] Что возвращается? (один объект / список с пагинацией / пустой 204?)
- [ ] Есть ли побочные эффекты? (создать рефлексию при крупной трате?)
- [ ] Как тестировать? (happy path + ошибки + граничные случаи)

---

## 12) Prisma plugin: декоратор `app.prisma`

Prisma-клиент подключается как Fastify-декоратор — доступен везде как `app.prisma`.

```typescript
// plugins/prisma.ts
import { PrismaPg } from '@prisma/adapter-pg';
import type { FastifyPluginAsync } from 'fastify';
import fp from 'fastify-plugin';
import { PrismaClient } from '../../generated/prisma/client';

// TypeScript знает про app.prisma во всём приложении
declare module 'fastify' {
  interface FastifyInstance {
    prisma: PrismaClient;
  }
}

const prismaPlugin: FastifyPluginAsync = async (app) => {
  const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL! });

  const prisma = new PrismaClient({
    adapter,
    // Логи запросов только при debug — не засоряет обычные логи
    log: app.log.level === 'debug' ? ['query', 'info', 'warn', 'error'] : ['error'],
  });

  await prisma.$connect();
  app.decorate('prisma', prisma);  // ← вот так app.prisma становится доступен

  // Закрываем соединение при остановке сервера
  app.addHook('onClose', async () => {
    await prisma.$disconnect();
  });
};

export default fp(prismaPlugin);
```

### Зачем `fp()`

Без `fp()` декоратор виден только внутри своего плагина. `fp()` («fastify-plugin»)
поднимает декоратор на уровень всего приложения — он доступен во всех дочерних
плагинах и роутах.

```
С fp()    → app.prisma доступен везде ✅
Без fp()  → app.prisma виден только в prismaPlugin ❌
```

Это же правило касается `authPlugin` (декоратор `app.authenticate`) и любых других
плагинов, которые добавляют что-то к `app`.

---

## 13) Logger: конфигурация per environment

Fastify использует [pino](https://getpino.io/) для логов. В проекте настроен
разный вывод в зависимости от окружения.

```typescript
// app.ts
const envToLogger = {
  development: {
    transport: {
      target: 'pino-pretty',  // человекочитаемый вывод с цветами
      options: {
        translateTime: 'HH:MM:ss Z',
        ignore: 'pid,hostname',
      },
    },
  },
  production: true,   // JSON-логи (парсятся Datadog / CloudWatch / etc.)
  test: false,        // логи выключены — не засоряют вывод тестов
};

export async function buildApp(opts?: FastifyServerOptions) {
  const app = Fastify({
    logger: envToLogger[env.NODE_ENV] ?? true,
    ...opts,
  });
}
```

### Как логировать в коде

```typescript
// В роутах — через request.log (привязан к request-id трассировки)
app.get('/', async (request) => {
  request.log.info({ userId: request.userId }, 'Fetching expenses');
});

// В error-handler — логируем 500-ошибки с полным stack trace
request.log.error(err);

// В плагинах — через app.log
app.log.info('Prisma connected');
```

```
✅ Логировать:
   - 500-ошибки с полным stack trace (в error-handler)
   - Запуск сервера, подключение к БД
   - Бизнес-события при необходимости (request.log.info)

❌ НЕ логировать:
   - Пароли, токены, персональные данные
   - 4xx-ошибки (нормальное поведение клиента, не проблема сервера)
   - console.log() в production-коде — только app.log / request.log
```

---

## 14) Prefix в роутах: как работает `app.register`

Когда модуль регистрируется с `{ prefix: '/expenses' }`, внутри модуля роуты
пишутся **относительно этого префикса**, а не абсолютно.

```typescript
// app.ts
await app.register(expenseRoutes, { prefix: '/expenses' });
await app.register(authRoutes,    { prefix: '/auth' });
```

```typescript
// modules/expenses/expenses.routes.ts

// ✅ ПРАВИЛЬНО — относительные пути
app.get('/', ...)        // → GET /expenses
app.get('/:id', ...)     // → GET /expenses/:id
app.post('/', ...)       // → POST /expenses

// ❌ НЕПРАВИЛЬНО — дублируем префикс
app.get('/expenses', ...)     // → GET /expenses/expenses  (404!)
app.get('/expenses/:id', ...) // → GET /expenses/expenses/:id (404!)
```

### Добавить preHandler для всего модуля сразу

```typescript
export const expenseRoutes: FastifyPluginAsyncZod = async (app) => {
  // Хук применится только к роутам внутри этого плагина
  app.addHook('preHandler', app.authenticate);

  app.get('/', async (request) => { ... });   // уже защищён
  app.post('/', async (request) => { ... });  // уже защищён
};
```

---

## 15) Refresh tokens: flow и реализация

Access token живёт `15m` (`sign: { expiresIn: '15m' }` в `plugins/auth.ts`).
Чтобы пользователь не разлогинивался каждые 15 минут — нужны refresh tokens.
В `config/env.ts` уже есть `JWT_REFRESH_SECRET` для этого.

### Принцип

```
Логин → выдаём два токена:
  access_token  (15 минут, в заголовке Authorization: Bearer ...)
  refresh_token (7-30 дней, в httpOnly cookie)

Запрос с истёкшим access_token:
  → фронт ловит 401
  → автоматически: POST /auth/refresh
  → сервер проверяет refresh_token из cookie
  → выдаёт новый access_token
  → фронт повторяет исходный запрос
```

### Почему refresh token в httpOnly cookie

```
❌ localStorage   — уязвим к XSS: любой JS на странице читает токен
❌ memory (var)   — сбрасывается при перезагрузке страницы
✅ httpOnly cookie — JS не может прочитать, браузер отправляет автоматически
```

### Реализация эндпоинтов

```typescript
// POST /auth/login — выдаём оба токена
app.post('/login', {
  schema: { body: loginSchema },
}, async (request, reply) => {
  const { accessToken, refreshToken } = await service.login(request.body);

  reply.setCookie('refresh_token', refreshToken, {
    httpOnly: true,
    secure: env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: 30 * 24 * 60 * 60,  // 30 дней в секундах
    path: '/auth/refresh',       // cookie отправляется только на этот путь
  });

  return reply.send({ accessToken });
});

// POST /auth/refresh — обновляем access token
app.post('/refresh', async (request, reply) => {
  const refreshToken = request.cookies.refresh_token;
  if (!refreshToken) throw new UnauthorizedError();

  const { accessToken } = await service.refresh(refreshToken);
  return reply.send({ accessToken });
});

// POST /auth/logout — сбрасываем refresh token
app.post('/logout', async (request, reply) => {
  reply.clearCookie('refresh_token', { path: '/auth/refresh' });
  return reply.status(204).send();
});
```

### ENV переменные

```
JWT_SECRET          — секрет для access tokens (min 32 символа)
JWT_REFRESH_SECRET  — отдельный секрет для refresh tokens (min 32 символа)
```

Два разных секрета важны: если скомпрометирован один, второй остаётся защищённым.

---

## 16) Тестирование: service tests и route tests

### Route tests: `buildApp()` + `app.inject()`

`app.inject()` — встроенный в Fastify HTTP-клиент для тестов. Не поднимает
реальный порт, работает in-process. Fastify выключает логи в `test`-окружении
автоматически (см. раздел 13).

```typescript
// modules/expenses/__tests__/expenses.routes.test.ts
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { buildApp } from '../../../app';

describe('POST /expenses', () => {
  let app: Awaited<ReturnType<typeof buildApp>>;

  beforeAll(async () => {
    app = await buildApp();  // buildApp без listen() — реального порта нет
  });

  afterAll(async () => {
    await app.close();
  });

  it('returns 401 without token', async () => {
    const response = await app.inject({
      method: 'POST',
      url: '/expenses',
      body: { amount: 100, category: 'food', date: '2025-01-15' },
    });
    expect(response.statusCode).toBe(401);
  });

  it('returns 400 for invalid body', async () => {
    const token = app.jwt.sign({ sub: 'user-123' });

    const response = await app.inject({
      method: 'POST',
      url: '/expenses',
      headers: { authorization: `Bearer ${token}` },
      body: { amount: -100 },  // невалидная сумма
    });

    expect(response.statusCode).toBe(400);
    expect(response.json().error).toBe('VALIDATION_ERROR');
  });

  it('creates expense with valid data', async () => {
    const token = app.jwt.sign({ sub: 'user-123' });

    const response = await app.inject({
      method: 'POST',
      url: '/expenses',
      headers: { authorization: `Bearer ${token}` },
      body: { amount: 150, category: 'food', date: '2025-01-15' },
    });

    expect(response.statusCode).toBe(201);
    expect(response.json()).toMatchObject({ amount: 150, category: 'food' });
  });
});
```

### Service tests: мок Prisma

Сервисы не знают про HTTP — тестируются без поднятия приложения.

```typescript
// modules/expenses/__tests__/expenses.service.test.ts
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { ExpenseService } from '../expenses.service';
import { NotFoundError, ForbiddenError } from '../../../shared/errors';

const prismaMock = {
  expense: {
    findUnique: vi.fn(),
    findMany: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
    count: vi.fn(),
  },
};

describe('ExpenseService.getById', () => {
  let service: ExpenseService;

  beforeEach(() => {
    vi.clearAllMocks();
    service = new ExpenseService(prismaMock as any);
  });

  it('throws NotFoundError when expense does not exist', async () => {
    prismaMock.expense.findUnique.mockResolvedValue(null);

    await expect(service.getById('user-1', 'expense-1'))
      .rejects.toThrow(NotFoundError);
  });

  it('throws ForbiddenError when expense belongs to another user', async () => {
    prismaMock.expense.findUnique.mockResolvedValue({
      id: 'expense-1',
      userId: 'other-user',
    });

    await expect(service.getById('user-1', 'expense-1'))
      .rejects.toThrow(ForbiddenError);
  });

  it('returns expense when it belongs to the user', async () => {
    const mockExpense = { id: 'expense-1', userId: 'user-1', amount: 100 };
    prismaMock.expense.findUnique.mockResolvedValue(mockExpense);

    const result = await service.getById('user-1', 'expense-1');
    expect(result).toEqual(mockExpense);
  });
});
```

### Структура тестов

```
modules/expenses/
├── expenses.routes.ts
├── expenses.service.ts
└── __tests__/
    ├── expenses.routes.test.ts   ← интеграционные (buildApp + app.inject)
    └── expenses.service.test.ts  ← юнит (мок Prisma, без HTTP)
```

```bash
npm run test          # все тесты один раз
npm run test:watch    # watch-режим при разработке
```
