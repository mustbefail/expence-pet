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
import { FastifyPluginAsync } from 'fastify';
import { ExpenseService } from './expenses.service';
import {
  createExpenseSchema,
  updateExpenseSchema,
  listExpensesQuerySchema,
} from './expenses.schemas';

export const expenseRoutes: FastifyPluginAsync = async (app) => {
  const service = new ExpenseService(app.prisma);

  // GET /expenses?month=2025-01&category=food&page=1&limit=20
  app.get('/expenses', {
    preHandler: [app.authenticate],  // JWT-проверка
  }, async (request, reply) => {
    const query = listExpensesQuerySchema.parse(request.query);
    const result = await service.list(request.userId, query);
    return reply.status(200).send(result);
  });

  // GET /expenses/:id
  app.get('/expenses/:id', {
    preHandler: [app.authenticate],
  }, async (request, reply) => {
    const { id } = request.params as { id: string };
    const expense = await service.getById(request.userId, id);
    return reply.status(200).send(expense);
  });

  // POST /expenses
  app.post('/expenses', {
    preHandler: [app.authenticate],
  }, async (request, reply) => {
    const data = createExpenseSchema.parse(request.body);
    const expense = await service.create(request.userId, data);
    return reply.status(201).send(expense);
  });

  // PUT /expenses/:id  (полное обновление)
  app.put('/expenses/:id', {
    preHandler: [app.authenticate],
  }, async (request, reply) => {
    const { id } = request.params as { id: string };
    const data = updateExpenseSchema.parse(request.body);
    const expense = await service.update(request.userId, id, data);
    return reply.status(200).send(expense);
  });

  // DELETE /expenses/:id
  app.delete('/expenses/:id', {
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

## 4) Валидация: Zod-схемы

Одно место для валидации, общие схемы в `packages/shared` (фронт тоже использует).

```typescript
// modules/expenses/expenses.schemas.ts
// (или packages/shared/src/schemas/expense.ts — если шаришь с фронтом)
import { z } from 'zod';

// --- Входные схемы (что приходит от клиента) ---

export const createExpenseSchema = z.object({
  amount: z.number().positive('Сумма должна быть положительной'),
  category: z.enum([
    'food', 'transport', 'entertainment',
    'shopping', 'bills', 'health', 'other',
  ]),
  description: z.string().max(200).optional(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Формат: YYYY-MM-DD'),
});

export const updateExpenseSchema = createExpenseSchema.partial();
// partial() — все поля становятся опциональными (для PATCH-подобного обновления)

export const listExpensesQuerySchema = z.object({
  month: z.string().regex(/^\d{4}-\d{2}$/).optional(),
  category: z.enum([
    'food', 'transport', 'entertainment',
    'shopping', 'bills', 'health', 'other',
  ]).optional(),
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

// --- Выходные типы (что отдаёт API) ---
// Обычно это Prisma-типы или их подмножества.
// Не нужно дублировать — TypeScript выведет типы из Prisma.

// --- Инферированные типы (для переиспользования) ---
export type CreateExpenseInput = z.infer<typeof createExpenseSchema>;
export type UpdateExpenseInput = z.infer<typeof updateExpenseSchema>;
export type ListExpensesQuery = z.infer<typeof listExpensesQuerySchema>;
```

**Важный момент: `z.coerce`**
Query-параметры всегда приходят как строки. `?page=2` → `"2"`, не `2`.
`z.coerce.number()` автоматически конвертирует строку в число.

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
  e.categoryName = await prisma.category.findUnique({ where: { id: e.categoryId } });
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
