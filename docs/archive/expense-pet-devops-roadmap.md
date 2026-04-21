# Expense Pet — DevOps, Тестирование и CI/CD роадмап

## Принципы

- Всё бесплатно или почти бесплатно на старте (free tier везде).
- CI/CD с первого коммита — не «потом настрою».
- Тесты растут вместе с фичами, а не пишутся «когда-нибудь после».
- Каждый этап добавляет ровно один DevOps-навык.

---

## Часть 1 — Репозиторий и инфраструктура

### Структура: монорепо

Один репозиторий на весь проект. Почему:
- Shared types (Zod schemas) между фронтом и бэком — один import, без публикации в npm
- Один PR = изменения на фронте И бэке вместе
- Один CI pipeline проверяет всё сразу

```
expense-pet/
├── apps/
│   ├── web/              # React PWA (Vite)
│   └── api/              # Fastify backend
├── packages/
│   └── shared/           # Zod v4 schemas, типы, утилиты
├── .github/
│   └── workflows/        # GitHub Actions
├── docker-compose.yml    # Локальная разработка (PostgreSQL, Redis позже)
├── biome.json            # Линтинг + форматирование (один инструмент)
├── .env.example
├── turbo.json            # Turborepo конфиг
├── package.json          # Корневой (workspaces)
└── README.md
```

### Инструмент монорепо: Turborepo

Почему не Nx: Turborepo проще, меньше магии, достаточно для 2-3 пакетов.
Что даёт: параллельные билды, кеширование задач, зависимости между пакетами.

```jsonc
// turbo.json
{
  "tasks": {
    "build": { "dependsOn": ["^build"], "outputs": ["dist/**"] },
    "test": { "dependsOn": ["^build"] },
    "typecheck": { "dependsOn": ["^build"] },
    "dev": { "persistent": true, "cache": false },
    "clean": { "cache": false }
  }
}
```

> **Примечание:** задача `lint` не объявлена в turbo — линтинг через Biome запускается из корня на весь проект (`biome check .`), а не через Turbo по пакетам.

```jsonc
// корневой package.json
{
  "workspaces": ["apps/*", "packages/*"],
  "scripts": {
    "dev": "turbo dev",
    "build": "turbo build",
    "test": "turbo test",
    "lint": "biome check .",
    "lint:fix": "biome check --fix .",
    "lint:ci": "biome ci .",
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

### Хостинг: что и где (всё бесплатно)

| Компонент | Платформа | Free tier |
|-----------|-----------|-----------|
| Репозиторий | **GitHub** (public или private) | Бесплатно |
| CI/CD | **GitHub Actions** | 2000 мин/мес на private, безлимит на public |
| Frontend | **Vercel** или **Cloudflare Pages** | Бесплатно для личных проектов |
| Backend | **Railway** | $5 кредит/мес (хватает) |
| PostgreSQL | **Neon** | Free tier: 0.5 GB, автосон |
| Redis (позже) | **Upstash** | Free tier: 10K команд/день |
| Мониторинг | **Sentry** (free tier) | 5K events/мес |
| Логи | **Better Stack (Logtail)** | 1 GB/мес |

**Итого: $0/мес** на старте. Railway может стоить $5/мес когда перерастёшь кредит.

### Почему не Docker для хостинга

Docker нужен для **локальной разработки** (PostgreSQL, Redis) и для понимания технологии.
Но для деплоя pet-проекта — overkill. Vercel/Railway деплоят из Git автоматически,
без Dockerfile. Docker для продакшена добавишь в этапе 8, когда захочешь понять
как это работает, но это не блокер.

---

## Часть 2 — Тестирование: стратегия и пирамида

### Пирамида тестов для Expense Pet

```
         ╱  E2E  ╲           ← мало, дорогие, медленные (Playwright)
        ╱──────────╲
       ╱ Integration ╲       ← средне, API + DB (Vitest + Supertest)
      ╱────────────────╲
     ╱    Unit tests     ╲   ← много, быстрые, дешёвые (Vitest)
    ╱──────────────────────╲
```

### Инструменты

| Что | Инструмент | Почему |
|-----|-----------|--------|
| Test runner | **Vitest** | Нативно для Vite, совместим с Jest API, быстрый |
| API-тесты | **Supertest** | HTTP-запросы к Fastify без поднятия сервера |
| E2E | **Playwright** | Кросс-браузерный, стабильнее Cypress, бесплатный |
| Моки БД | **Testcontainers** (или in-memory) | Реальный PostgreSQL в Docker для тестов |
| Coverage | Vitest built-in (`--coverage`) | Встроенный, без настройки |
| Мутационное (позже) | **Stryker** | Проверяет качество самих тестов |

---

## Часть 3 — Этапы (привязаны к основному роадмапу)

### Этап 0 — Фундамент DevOps

**Что настраиваем:**

#### 1. GitHub-репозиторий
- Приватный репо (бесплатно)
- Branch protection на `main`: require PR + CI passing
- Ветвление: `main` → `dev` → `feature/stage-0-crud` → PR в `dev` → PR в `main`
- Conventional Commits: `feat:`, `fix:`, `chore:`, `test:`, `docs:`

#### 2. Docker для локальной разработки
```yaml
# docker-compose.yml
services:
  postgres:
    image: postgres:16-alpine
    ports:
      - "5432:5432"
    environment:
      POSTGRES_USER: expense_pet
      POSTGRES_PASSWORD: local_password
      POSTGRES_DB: expense_pet
    volumes:
      - pgdata:/var/lib/postgresql/data

volumes:
  pgdata:
```

```bash
# Запуск локально
docker compose up -d          # поднять PostgreSQL
npm run dev                   # запустить фронт + бэк через turborepo
```

#### 3. Переменные окружения
```bash
# .env.example (коммитится в Git)
DATABASE_URL=postgresql://expense_pet:local_password@localhost:5432/expense_pet
JWT_SECRET=change-me-in-production-must-be-32-chars
JWT_REFRESH_SECRET=change-me-too-in-production-32-chars
VITE_API_URL=http://localhost:3000

# .env (НЕ коммитится, в .gitignore)
# Копируется из .env.example и заполняется
```

#### 4. Линтинг и форматирование (pre-commit)

Используем **Biome** — единый инструмент вместо ESLint + Prettier. Быстрее, проще конфигурация, один пакет вместо восьми.

```bash
npm install -D @biomejs/biome husky lint-staged
npx @biomejs/biome init
npx husky init
```

```jsonc
// package.json (корневой) — секция lint-staged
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

```bash
# .husky/pre-commit
npx lint-staged
```

Теперь каждый коммит автоматически линтится и форматируется через Biome.

> **Важно:** lint-staged запускает только Biome (форматирование + линт), но **не typecheck** (`tsc --noEmit`). Ошибки типов ловятся в CI, не на коммите — чтобы коммиты были быстрыми.

#### 5. Первый GitHub Actions workflow

```yaml
# .github/workflows/ci.yml
name: CI

on:
  push:
    branches: [main, dev]
  pull_request:
    branches: [main, dev]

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
      - uses: actions/checkout@v4

      - uses: actions/setup-node@v4
        with:
          node-version: 25
          cache: 'npm'

      - run: npm ci

      - name: Generate Prisma Client
        run: cd apps/api && npx prisma generate

      - name: Run migrations
        run: cd apps/api && npx prisma migrate deploy
        env:
          DATABASE_URL: postgresql://test:test@localhost:5432/test

      - name: Lint (Biome)
        run: npm run lint:ci

      - name: Typecheck
        run: npm run typecheck

      - name: Unit & Integration tests
        run: npm run test
        env:
          DATABASE_URL: postgresql://test:test@localhost:5432/test
          JWT_SECRET: test-secret-that-is-at-least-32-chars-long
          JWT_REFRESH_SECRET: test-refresh-secret-at-least-32-chars
          NODE_ENV: test

      - name: Build
        run: npm run build
```

**Что этот workflow делает:**
1. Поднимает PostgreSQL в Docker (service container)
2. Устанавливает зависимости с кешированием
3. Генерирует Prisma Client и запускает миграции
4. Проверяет линтинг через `biome ci` (строгий режим, без автофиксов)
5. Проверяет типы (typecheck)
6. Запускает тесты
7. Собирает билд

Всё это на каждый push и PR. Если что-то падает — PR нельзя мержить.

#### 6. Первые тесты (unit)

**Бэкенд — доменная логика:**
```typescript
// apps/api/src/domain/__tests__/points.test.ts
import { describe, it, expect } from 'vitest';
import { calculateSpendMultiplier } from '../points';

describe('calculateSpendMultiplier', () => {
  it('returns 1.5x when spent ≤ 50% of budget', () => {
    expect(calculateSpendMultiplier(400, 1000)).toBe(1.5);
  });

  it('returns 1.0x when spent equals budget', () => {
    expect(calculateSpendMultiplier(1000, 1000)).toBe(1.0);
  });

  it('returns 0.2x when overspent > 120%', () => {
    expect(calculateSpendMultiplier(1500, 1000)).toBe(0.2);
  });

  it('handles zero budget gracefully', () => {
    expect(calculateSpendMultiplier(100, 0)).toBe(0);
  });
});
```

**Бэкенд — API (integration):**
```typescript
// apps/api/src/routes/__tests__/expenses.test.ts
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { buildApp } from '../../app';

describe('POST /expenses', () => {
  let app: FastifyInstance;
  let authToken: string;

  beforeAll(async () => {
    app = await buildApp({ testing: true });
    // создать тестового юзера, получить токен
    const res = await app.inject({
      method: 'POST',
      url: '/auth/register',
      payload: { email: 'test@test.com', password: 'password123', name: 'Test' },
    });
    authToken = res.json().accessToken;
  });

  afterAll(async () => {
    await app.close();
  });

  it('creates expense and returns 201', async () => {
    const res = await app.inject({
      method: 'POST',
      url: '/expenses',
      headers: { authorization: `Bearer ${authToken}` },
      payload: { amount: 150, category: 'food', description: 'Обед', date: '2025-01-15' },
    });

    expect(res.statusCode).toBe(201);
    expect(res.json()).toMatchObject({
      amount: 150,
      category: 'food',
    });
  });

  it('returns 401 without token', async () => {
    const res = await app.inject({
      method: 'POST',
      url: '/expenses',
      payload: { amount: 100, category: 'food', date: '2025-01-15' },
    });

    expect(res.statusCode).toBe(401);
  });

  it('returns 400 with invalid data', async () => {
    const res = await app.inject({
      method: 'POST',
      url: '/expenses',
      headers: { authorization: `Bearer ${authToken}` },
      payload: { amount: -50, category: 'invalid' },
    });

    expect(res.statusCode).toBe(400);
  });
});
```

**Фронт — компоненты (пока минимально):**
```typescript
// apps/web/src/features/expenses/components/__tests__/ExpenseForm.test.tsx
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ExpenseForm } from '../ExpenseForm';

describe('ExpenseForm', () => {
  it('shows validation error for negative amount', async () => {
    const onSubmit = vi.fn();
    render(<ExpenseForm onSubmit={onSubmit} />);

    await userEvent.type(screen.getByLabelText(/сумма/i), '-50');
    await userEvent.click(screen.getByRole('button', { name: /сохранить/i }));

    expect(screen.getByText(/больше 0/i)).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });
});
```

#### Этап 0 — Definition of Done (DevOps)
- [ ] Монорепо с Turborepo работает (`npm run dev` запускает всё)
- [ ] Docker Compose поднимает PostgreSQL локально
- [ ] Husky + lint-staged (Biome) на pre-commit
- [ ] GitHub Actions CI проходит на каждый PR
- [ ] Есть хотя бы 5 unit-тестов и 3 integration-теста
- [ ] Branch protection на main

---

### Этап 1 — Деплой + Preview Environments

**Что добавляем:**

#### 1. Деплой фронта на Vercel
```bash
# Vercel автоматически подхватывает Vite-проект
# В настройках Vercel:
#   Root Directory: apps/web
#   Build Command: cd ../.. && npm run build --filter=web
#   Output Directory: apps/web/dist
```

Каждый PR → Vercel создаёт **Preview URL** автоматически. Можно посмотреть фронт
до мержа. Это бесплатно.

#### 2. Деплой бэка на Railway
```bash
# Railway:
#   Root Directory: /
#   Build Command: npm run build --filter=api
#   Start Command: node apps/api/dist/server.js
#   Переменные: DATABASE_URL, JWT_SECRET (в Railway dashboard)
```

Railway тоже умеет Preview Environments (деплой на PR), но это платная фича.
На старте — деплой только `main` ветки.

#### 3. БД на Neon
```bash
# Neon PostgreSQL:
#   Создать проект → получить DATABASE_URL
#   Добавить в Railway environment variables
#   Neon branching (бесплатно): отдельная БД для preview — позже
```

#### 4. Расширяем CI: деплой

```yaml
# .github/workflows/deploy.yml
name: Deploy

on:
  push:
    branches: [main]

jobs:
  deploy-api:
    runs-on: ubuntu-latest
    needs: ci  # сначала CI должен пройти
    steps:
      - uses: actions/checkout@v4
      # Railway деплоит автоматически при push в main
      # Этот job — для будущих шагов (миграции, smoke test)

      - name: Run DB migrations
        run: cd apps/api && npx prisma migrate deploy
        env:
          DATABASE_URL: ${{ secrets.DATABASE_URL }}
```

#### 5. Тесты для этапа 1
- Unit: формула SpendMultiplier (все ветки)
- Integration: `GET /budget/summary` возвращает правильные агрегаты
- Тест: месячные очки считаются корректно при разных % расхода

#### Этап 1 — Definition of Done (DevOps)
- [ ] Фронт деплоится на Vercel автоматически
- [ ] Бэк деплоится на Railway автоматически
- [ ] БД на Neon, миграции запускаются при деплое
- [ ] Preview URL для фронта на каждый PR
- [ ] Тесты формулы очков покрывают все ветки

---

### Этап 2 — Покрытие тестами + первые метрики

**Что добавляем:**

#### 1. Code coverage в CI
```yaml
# В ci.yml, шаг тестов:
- name: Tests with coverage
  run: npm run test -- --coverage
  env:
    DATABASE_URL: postgresql://test:test@localhost:5432/test

- name: Upload coverage
  uses: codecov/codecov-action@v4
  with:
    files: ./apps/api/coverage/lcov.info,./apps/web/coverage/lcov.info
```

**Codecov** (бесплатно для public/open-source) — показывает покрытие в PR:
«Этот PR снизил покрытие с 72% до 68%» — наглядно видно, если забыл тесты.

#### 2. Целевое покрытие

| Слой | Цель | Почему |
|------|------|--------|
| Доменная логика (формулы, расчёты) | **90%+** | Это ядро, ошибки тут = неправильные очки |
| API роуты | **70%+** | Happy path + основные ошибки |
| Фронт компоненты | **50%+** | Формы и критические flow |
| Утилиты (formatCurrency, formatDate) | **100%** | Просто, быстро, важно |

Не гонись за 100% везде — это ловушка. Покрывай то, что ломается.

#### 3. Тесты HonestyMultiplier
```typescript
describe('calculateHonestyMultiplier', () => {
  it('gives bonus for ≥80% active days', () => {
    expect(calculateHonestyMultiplier(25, 31)).toBe(1.2);
  });

  it('gives penalty for <30% active days', () => {
    expect(calculateHonestyMultiplier(5, 31)).toBe(0.4);
  });

  it('handles February correctly', () => {
    expect(calculateHonestyMultiplier(23, 28)).toBe(1.2);
  });

  it('returns 0 for zero total days', () => {
    expect(calculateHonestyMultiplier(0, 0)).toBe(0);
  });
});
```

#### Этап 2 — Definition of Done (DevOps)
- [ ] Coverage отчёт в каждом PR (Codecov или встроенный)
- [ ] Доменная логика покрыта на 90%+
- [ ] HonestyMultiplier — все граничные случаи

---

### Этап 3 — Тестирование дат и таймзон

**Проблема:** дейлики и стрики зависят от «сегодня», а «сегодня» зависит от таймзоны
пользователя. Это частый источник багов.

**Что добавляем:**

#### 1. Мокирование даты в тестах
```typescript
import { vi, describe, it, expect, beforeEach, afterEach } from 'vitest';

describe('daily generation', () => {
  beforeEach(() => {
    // Фиксируем "сейчас" = 15 января 2025, 23:59 UTC
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2025-01-15T23:59:00Z'));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('generates daily for correct date in UTC+2 timezone', () => {
    // Для юзера в UTC+2 это уже 16 января 02:59
    const daily = generateDailyForUser({ timezone: 'Europe/Kyiv' });
    expect(daily.date).toBe('2025-01-16');
  });

  it('generates daily for correct date in UTC-8 timezone', () => {
    // Для юзера в UTC-8 это ещё 15 января 15:59
    const daily = generateDailyForUser({ timezone: 'America/Los_Angeles' });
    expect(daily.date).toBe('2025-01-15');
  });
});
```

#### 2. Тесты стрика
```typescript
describe('streak calculation', () => {
  it('counts consecutive days correctly', () => {
    const activeDates = ['2025-01-13', '2025-01-14', '2025-01-15'];
    expect(calculateStreak(activeDates, '2025-01-15')).toBe(3);
  });

  it('resets streak on gap', () => {
    const activeDates = ['2025-01-12', '2025-01-14', '2025-01-15'];
    expect(calculateStreak(activeDates, '2025-01-15')).toBe(2);
  });

  it('returns 0 if no activity today', () => {
    const activeDates = ['2025-01-13', '2025-01-14'];
    expect(calculateStreak(activeDates, '2025-01-15')).toBe(0);
  });
});
```

#### Этап 3 — Definition of Done (DevOps)
- [ ] Все тесты с датами используют фейковые таймеры
- [ ] Стрик протестирован на граничных случаях
- [ ] Таймзона пользователя учтена в тестах

---

### Этап 4 — E2E тесты (Playwright)

**Почему именно сейчас:** к этапу 4 у тебя достаточно flow (auth → трата → рефлексия),
чтобы E2E имел смысл. Раньше — мало сценариев, не оправдывает настройку.

**Что добавляем:**

#### 1. Playwright setup
```bash
npm install -D @playwright/test
npx playwright install  # скачать браузеры
```

```typescript
// playwright.config.ts
import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './e2e',
  baseURL: 'http://localhost:5173',
  webServer: [
    {
      command: 'npm run dev --filter=api',
      port: 3000,
      reuseExistingServer: !process.env.CI,
    },
    {
      command: 'npm run dev --filter=web',
      port: 5173,
      reuseExistingServer: !process.env.CI,
    },
  ],
});
```

#### 2. Первые E2E тесты
```typescript
// e2e/expense-flow.spec.ts
import { test, expect } from '@playwright/test';

test.describe('Expense flow', () => {
  test.beforeEach(async ({ page }) => {
    // Seed тестового юзера через API или фикстуру
    await page.goto('/login');
    await page.fill('[name="email"]', 'e2e@test.com');
    await page.fill('[name="password"]', 'password123');
    await page.click('button[type="submit"]');
    await page.waitForURL('/');
  });

  test('can create expense and see it in list', async ({ page }) => {
    await page.goto('/expenses/new');
    await page.fill('[name="amount"]', '250');
    await page.selectOption('[name="category"]', 'food');
    await page.fill('[name="description"]', 'Ужин в ресторане');
    await page.click('button[type="submit"]');

    await page.waitForURL('/expenses');
    await expect(page.getByText('250')).toBeVisible();
    await expect(page.getByText('Ужин в ресторане')).toBeVisible();
  });

  test('large expense triggers reflection pre-check', async ({ page }) => {
    await page.goto('/expenses/new');
    await page.fill('[name="amount"]', '5000');
    await page.selectOption('[name="category"]', 'shopping');
    await page.click('button[type="submit"]');

    // Должна появиться модалка рефлексии
    await expect(page.getByText(/уверен/i)).toBeVisible();
    await expect(page.getByText(/отложить/i)).toBeVisible();
  });
});
```

#### 3. E2E в CI
```yaml
# Добавить в ci.yml
  e2e:
    runs-on: ubuntu-latest
    needs: ci
    services:
      postgres:
        image: postgres:16-alpine
        env:
          POSTGRES_USER: test
          POSTGRES_PASSWORD: test
          POSTGRES_DB: test
        ports:
          - 5432:5432

    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 25
          cache: 'npm'

      - run: npm ci
      - run: npx playwright install --with-deps

      - name: Run E2E tests
        run: npx playwright test
        env:
          DATABASE_URL: postgresql://test:test@localhost:5432/test

      - uses: actions/upload-artifact@v4
        if: failure()
        with:
          name: playwright-report
          path: playwright-report/
```

**Важно:** E2E тесты медленные. Запускай их только на PR в `main`, не на каждый push.

#### Этап 4 — Definition of Done (DevOps)
- [ ] Playwright настроен и запускается локально
- [ ] 3–5 E2E сценариев: auth flow, CRUD трат, reflection pre-check
- [ ] E2E запускается в CI на PR в main
- [ ] Артефакты (скриншоты/видео) при падении

---

### Этап 5 — Seed data и тестовые окружения

**Что добавляем:**

#### 1. Seed-скрипт для магазина и тестовых данных
```typescript
// apps/api/prisma/seed.ts
import { PrismaClient } from '../generated/prisma';

const prisma = new PrismaClient();

async function main() {
  // Магазин
  await prisma.shopItem.createMany({
    data: [
      { name: 'Пиратская шляпа', type: 'SKIN', price: 500, rarity: 'common' },
      { name: 'Золотой фон', type: 'BACKGROUND', price: 1000, rarity: 'rare' },
      // ...
    ],
    skipDuplicates: true,
  });

  // Тестовый юзер (только для dev/test)
  if (process.env.NODE_ENV !== 'production') {
    await prisma.user.upsert({
      where: { email: 'dev@test.com' },
      update: {},
      create: {
        email: 'dev@test.com',
        passwordHash: await hash('password123'),
        name: 'Dev User',
      },
    });
  }
}
```

#### 2. Отдельные env для окружений

```
.env.development    # Локальная разработка
.env.test           # Тесты (CI и локально)
.env.production     # Продакшен (только в Railway/Vercel)
```

#### Этап 5 — Definition of Done (DevOps)
- [ ] Seed-скрипт заполняет магазин и тестовые данные
- [ ] E2E тесты покупки из магазина
- [ ] Разделены env-файлы для dev/test/prod

---

### Этап 6 — Мониторинг и error tracking

**Что добавляем:**

#### 1. Sentry (free tier)
```typescript
// apps/api/src/plugins/sentry.ts
import * as Sentry from '@sentry/node';

Sentry.init({
  dsn: process.env.SENTRY_DSN,
  environment: process.env.NODE_ENV,
  tracesSampleRate: 0.1, // 10% транзакций для performance
});

// В Fastify error handler:
app.setErrorHandler((error, request, reply) => {
  Sentry.captureException(error);
  reply.status(500).send({ error: 'Internal Server Error' });
});
```

```typescript
// apps/web/src/app/App.tsx
import * as Sentry from '@sentry/react';

Sentry.init({
  dsn: import.meta.env.VITE_SENTRY_DSN,
  environment: import.meta.env.MODE,
});
```

Теперь каждая необработанная ошибка на фронте и бэке → попадает в Sentry dashboard
с stack trace, контекстом, и breadcrumbs.

#### 2. Health check endpoint
```typescript
// apps/api/src/routes/health.ts
app.get('/health', async () => {
  const dbOk = await prisma.$queryRaw`SELECT 1`.then(() => true).catch(() => false);
  return {
    status: dbOk ? 'ok' : 'degraded',
    timestamp: new Date().toISOString(),
    db: dbOk ? 'connected' : 'disconnected',
  };
});
```

#### 3. Uptime monitoring
Бесплатные варианты: **UptimeRobot** или **Better Stack** — пингует `/health`
каждые 5 минут, шлёт alert в Telegram/email если упал.

#### Этап 6 — Definition of Done (DevOps)
- [ ] Sentry ловит ошибки на фронте и бэке
- [ ] Health check endpoint
- [ ] Uptime monitoring настроен

---

### Этап 7 — Lighthouse CI + PWA-валидация

**Что добавляем:**

#### 1. Lighthouse CI в GitHub Actions
```yaml
# .github/workflows/lighthouse.yml
name: Lighthouse

on:
  pull_request:
    branches: [main]

jobs:
  lighthouse:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 25
      - run: npm ci
      - run: npm run build --filter=web

      - name: Lighthouse CI
        uses: treosh/lighthouse-ci-action@v11
        with:
          uploadArtifacts: true
          configPath: ./lighthouserc.json
```

```jsonc
// lighthouserc.json
{
  "ci": {
    "assert": {
      "assertions": {
        "categories:performance": ["warn", { "minScore": 0.8 }],
        "categories:accessibility": ["error", { "minScore": 0.9 }],
        "categories:best-practices": ["warn", { "minScore": 0.9 }],
        "categories:pwa": ["warn", { "minScore": 0.8 }]
      }
    }
  }
}
```

Теперь на каждый PR видно: PWA score, performance, accessibility. Если PWA < 80% — warning.

#### Этап 7 — Definition of Done (DevOps)
- [ ] Lighthouse CI в PR
- [ ] PWA score ≥ 80%
- [ ] Offline тесты (Playwright с `context.setOffline(true)`)

---

### Этап 8 — Docker для бэкенда (опционально)

**Зачем:** понимание контейнеризации, подготовка к self-hosting если захочется.

```dockerfile
# apps/api/Dockerfile
FROM node:25-alpine AS builder
WORKDIR /app
COPY package*.json turbo.json ./
COPY apps/api/package.json apps/api/
COPY packages/shared/package.json packages/shared/
RUN npm ci
COPY .. .
RUN npm run build --filter=api

FROM node:25-alpine AS runner
WORKDIR /app
COPY --from=builder /app/apps/api/dist ./dist
COPY --from=builder /app/apps/api/package.json ./
COPY --from=builder /app/node_modules ./node_modules
EXPOSE 3000
CMD ["node", "dist/server.js"]
```

```yaml
# docker-compose.prod.yml (для self-hosting)
services:
  api:
    build:
      context: .
      dockerfile: apps/api/Dockerfile
    ports:
      - "3000:3000"
    environment:
      DATABASE_URL: ${DATABASE_URL}
    depends_on:
      - postgres

  postgres:
    image: postgres:16-alpine
    volumes:
      - pgdata:/var/lib/postgresql/data
    environment:
      POSTGRES_PASSWORD: ${POSTGRES_PASSWORD}
```

#### Этап 8 — Definition of Done (DevOps)
- [ ] Dockerfile собирает бэкенд
- [ ] docker-compose.prod.yml запускает всё одной командой
- [ ] Multi-stage build (builder + runner)

---

### Этап 9–10 — Финальные улучшения

- **Dependabot**: автоматические PR при обновлении зависимостей
- **GitHub release**: автоматический changelog из Conventional Commits
- **Database backups**: Neon имеет point-in-time recovery бесплатно
- **Load testing** (опционально): k6 для проверки API под нагрузкой

```yaml
# .github/dependabot.yml
version: 2
updates:
  - package-ecosystem: "npm"
    directory: "/"
    schedule:
      interval: "weekly"
    groups:
      production:
        patterns: ["*"]
        exclude-patterns: ["@types/*", "@biomejs/*"]
```

---

## Сводная таблица: что когда учим

| Этап | DevOps навык | Тестирование |
|------|-------------|-------------|
| 0 | Git flow, Docker Compose, GitHub Actions CI, Husky + Biome | Unit + Integration (Vitest + Supertest) |
| 1 | Деплой (Vercel + Railway + Neon), Preview env | Тесты бизнес-логики |
| 2 | Code coverage (Codecov) | Граничные случаи, coverage goals |
| 3 | — | Мокирование дат, таймзоны |
| 4 | E2E в CI (Playwright) | E2E сценарии |
| 5 | Seed scripts, env separation | Тесты с seed data |
| 6 | Sentry, health checks, uptime | Error tracking |
| 7 | Lighthouse CI | PWA/offline тесты |
| 8 | Docker, multi-stage builds | — |
| 9–10 | Dependabot, releases, backups | Load testing (k6) |

---

## Стоимость всего стека

| Сервис | Цена |
|--------|------|
| GitHub (private) | $0 |
| GitHub Actions | $0 (2000 мин/мес) |
| Vercel | $0 |
| Railway | $0–5/мес |
| Neon PostgreSQL | $0 |
| Sentry | $0 (5K events) |
| UptimeRobot | $0 |
| Codecov | $0 (public repo) |
| **Итого** | **$0–5/мес** |