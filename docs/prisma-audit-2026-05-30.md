# Аудит налаштування Prisma — `apps/api`

**Дата:** 2026-05-30
**Версія Prisma:** CLI `7.5.0` / `@prisma/client` `7.8.0` (Postgres + driver adapter)
**Метод:** статичний аналіз схеми/конфігів/коду доступу до даних + жива перевірка проти БД (`prisma validate`, `migrate status`, `migrate diff`), звірено зі skill `prisma-upgrade-v7`.

---

## Підсумок (TL;DR)

**Ядро налаштовано правильно і сучасно.** Проєкт коректно реалізує патерн Prisma v7 (driver adapter `PrismaPg` + `prisma.config.ts` + генератор `prisma-client` з явним `output`). Схема валідна, **дрейфу на момент аудиту не виявлено**, усі 10 міграцій застосовані, транзакції/проєкції/маппінг помилок — на місці.

Реальні проблеми зосереджені **не в самій БД**, а навколо неї: гігієна версій, шлях зборки/деплою скомпільованого коду (зараз «дрімає», бо все працює через `tsx`) і DX свіжого клону.

| Сер. | # | Знахідка |
|------|---|----------|
| 🟠 Medium | M1 | Розбіжність версій CLI (7.5.0) і `@prisma/client` (7.8.0) |
| 🟠 Medium | M2 | Шлях `npm run build && npm start` (`node dist`) непрацездатний (3 причини), замаскований `tsx` |
| 🟠 Medium | M3 | Немає `prisma generate` у `postinstall`/`prebuild` → свіжий клон не збереться |
| 🟡 Low | L1 | Плагін/seed читають `process.env.DATABASE_URL` повз валідований `env` (zod) |
| 🟡 Low | L2 | `PrismaPg` без налаштування пулу; adapter створюється на рівні модуля |
| 🟡 Low | L3 | Singleton-екземпляри помилок у `PRISMA_ERROR_MAP`; покрито лише 2 коди |
| 🟡 Low | L4 | `seed.ts`: `deleteMany` + recreate — ризик FK при повторному запуску; seed не підключений до `prisma.config.ts` |
| ⚪ Info | I1–I3 | Stray-файли в git, безіменна міграція, відсутній `directUrl` |

---

## ✅ Що зроблено правильно (перевірено доказами)

1. **Driver adapter v7 — коректно.** `PrismaPg({ connectionString })` + `@prisma/adapter-pg` + `pg`. Це обовʼязкова вимога v7 для SQL-провайдерів, і вона виконана (`src/plugins/prisma.ts:17-23`).
2. **`prisma.config.ts` — за каноном v7:** `defineConfig`, `import 'dotenv/config'`, `datasource.url: env('DATABASE_URL')`, явний `migrations.path`.
3. **Генератор `prisma-client` з явним `output = "../generated/prisma"`** — правильний (новий) генератор v7, не legacy `prisma-client-js`.
4. **Схема валідна:** `prisma validate` → *"The schema is valid 🚀"*.
5. **Дрейфу не виявлено (сильна перевірка, на момент аудиту):** `prisma migrate diff --from-config-datasource --to-schema` → *"No difference detected"*. Тобто жива БД збігається не лише з історією міграцій, а й з поточним datamodel. `migrate status` → *"Database schema is up to date"*, усі 10 міграцій застосовано. *(Це разове спостереження проти живої БД на 2026-05-30, а не довічна гарантія — перезапустіть перевірку після змін схеми.)*
6. **Якісне моделювання схеми:**
   - `@@map` + `@map` (snake_case у БД, camelCase у коді) — послідовно.
   - Гроші — `Decimal @db.Decimal(10,2)` (а не `Float`). ✔ правильний вибір типу.
   - Індекси під реальні запити: `@@index([userId, date])`, `@@index([userId, categoryId])`, `@@index([userId, tag])`, `@@index([lastTriggeredAt])`.
   - `onDelete: Cascade` на «власних» звʼязках (expenses/budgets/observations/userCategories → User; aiComments → Expense).
   - Складені ключі/унікальність: `@@id([userId, categoryId])`, `@@unique([userId, month])`.
7. **Транзакції — там, де треба інваріант:** `expense create/update` з upsert `userCategory` обгорнуто в `$transaction` (`expenses.service.ts:71, 108`); `category + userCategory` — теж (`categories.repository.ts:9`).
8. **Захист чутливих полів:** `safeSelect` / явні `select`-проєкції (`auth`, `user`, `expenseSelect`) — `passwordHash` не витікає.
9. **Маппінг помилок Prisma** через `handlePrismaError` (P2025→NotFound, P2002→Conflict) у `.catch()` на update/delete — відповідає конвенціям `CLAUDE.md`.
10. **Життєвий цикл зʼєднання:** `$connect()` на старті, `$disconnect()` у хуку `onClose`.

---

## 🟠 Medium

### M1 — Розбіжність версій CLI ↔ Client
`apps/api/package.json` оголошує `prisma: ^7.4.1`, але `@prisma/client: ^7.8.0` та `@prisma/adapter-pg: ^7.8.0`. Фактично встановлено **CLI 7.5.0 / client 7.8.0** (`prisma --version`). Prisma вимагає тримати CLI і Client у синхроні — інакше можливі розбіжності генерації/рантайму. CLI навіть сам пропонує апдейт `7.5.0 → 7.8.0`.

**Фікс:**
```jsonc
// apps/api/package.json — закріпити однакову версію
"@prisma/client": "7.8.0",
"@prisma/adapter-pg": "7.8.0",
"prisma": "7.8.0"        // devDependencies
```
далі `npm install && npx prisma generate`.

### M2 — Шлях `node dist` непрацездатний (зараз дрімає)
`npm run dev` працює через `tsx` (і docker-compose теж — лише `Dockerfile.dev`), тому проблема **не проявляється**. Але `npm run build && npm start` зламається з трьох причин одразу:

1. **Невірний шлях запуску.** `start: node dist/server.js`, але через `include: ["src","generated"]` `tsc` кладе вихід у `dist/src/server.js` (перевірено: `dist/server.js` відсутній).
2. **ESM/CJS неузгодженість.** `tsconfig` має `module: ESNext` (емітить ESM-`import`), але в `package.json` немає `"type": "module"` → Node трактує `.js` як CommonJS → `SyntaxError: Cannot use import statement outside a module`. Згенерований клієнт `prisma-client` до того ж використовує `import.meta.url` (ESM-only) і впаде в CJS.
3. **Path-аліаси не переписуються.** `tsc` не розгортає `paths` (`@/prisma/*`, `@/...`); у `dist/src/plugins/prisma.js` лишається `from '@/prisma/client'` → Node не зрезолвить. `moduleResolution: bundler` передбачає бандлер, а не «голий» Node.

**Фікс (обрати напрямок):**
- **Варіант A — лишитись на `tsx` у проді** (узгоджується з наявним `Dockerfile.dev`): прибрати/виправити оманливі скрипти `build`/`start`, документувати tsx як рантайм.
- **Варіант B — справді запускати `node dist`** (ESM-first, як радить `prisma-upgrade-v7`):
  - додати `"type": "module"` у `apps/api/package.json`;
  - `moduleResolution: "NodeNext"`, явні `.js` у відносних імпортах;
  - розгортати аліаси через `tsc-alias` (або `imports`-map у package.json);
  - виправити `start` → `node dist/src/server.js`.
- **Якщо лишатись на CJS** — додати `moduleFormat = "cjs"` у блок `generator client` і `module: "CommonJS"` у tsconfig (інакше згенерований клієнт ESM не завантажиться).

> Серйозність — Medium, а не High: дефект реальний, але латентний (продакшн зборки ніхто не запускає).

### M3 — Немає `prisma generate` на install/build
`generated/prisma` у `.gitignore`, і ніде немає `postinstall`/`prebuild`/`generate`. На свіжому клоні `npm ci && npm run dev|build` впаде на імпорті `@/prisma/client`, доки хтось вручну не виконає `prisma generate`.

**Фікс:** у `apps/api/package.json`:
```jsonc
"scripts": {
  "postinstall": "prisma generate"
  // або "prebuild": "prisma generate"
}
```

---

## 🟡 Low

### L1 — Валідація env обходиться
`src/config/env.ts` валідує `DATABASE_URL` через zod (`startsWith('postgresql://')`), але `plugins/prisma.ts:12` і `prisma/seed.ts:4` читають `process.env.DATABASE_URL` напряму з власним `TypeError`. Для seed (окремий процес) це прийнятно, а **плагін варто перевести на валідований `env`** — єдине джерело істини, менше дублювання.

### L2 — Пул і час життя adapter
`new PrismaPg({ connectionString })` використовує дефолти драйвера `pg` (Pool `max=10`, без явних таймаутів). Для поточного масштабу — ок; зафіксувати на майбутнє (скейл/serverless): передати опції пулу. Також adapter створюється на рівні модуля (один спільний на імпорт) — це привʼязує плагін до env під час імпорту й ускладнює тести. Розгляньте створення adapter усередині плагіна з валідованого `env`.

### L3 — Singleton-помилки в `PRISMA_ERROR_MAP`
`new NotFoundError()` / `new ConflictError()` створюються один раз при завантаженні модуля й перевикидаються на всі запити (спільний stack trace; якщо щось мутує помилку — протече між запитами). Патерн збігається з прикладом у `CLAUDE.md`, тож допустимо, але **фабрика безпечніша**:
```ts
const PRISMA_ERROR_MAP: Record<string, () => AppError> = {
  P2025: () => new NotFoundError(),
  P2002: () => new ConflictError(),
};
```
Також покрито лише `P2025`/`P2002`. Поширені `P2003` (FK violation) і `P2000` (value too long) провалюються в сирий error → 500. Варто додати маппінг.

### L4 — Крихкий seed
`seed.ts` робить `deleteMany({ where: { isDefault: true }})` і пересоздає категорії з новими `autoincrement` id. `Expense.category` не має `onDelete` (дефолт `Restrict`), тож повторний seed після того, як користувачі створили витрати на дефолтних категоріях, впаде на FK; нові id осиротять посилання. Безпечніше — ідемпотентний `upsert` за унікальним `title`. Додатково: seed **не підключений** до `prisma.config.ts` (`migrations.seed`), тож `prisma migrate reset/dev` його не запустить — лише `npm run db:seed`.

---

## ⚪ Info / гігієна

- **I1 — Stray-файли в git.** `generated/prisma/wasm-edge-light-loader.mjs` і `wasm-worker-loader.mjs` відстежуються git попри `/generated/prisma` у `.gitignore` (закомічені до правила). Прибрати: `git rm --cached apps/api/generated/prisma/wasm-*.mjs`.
- **I2 — Безіменна міграція** `20260221102048` (тільки таймстемп — створена `prisma migrate dev` без `--name`). Перейменовувати застосовану міграцію НЕ варто (зміниться checksum) — просто конвенція на майбутнє: завжди `--name`.
- **I3 — Немає `directUrl`.** Для локального одиничного Postgres не потрібен. Знадобиться при переході на пулер (PgBouncer / Prisma Postgres), де міграціям потрібне пряме зʼєднання.

---

## 🔌 Prisma MCP — статус

MCP-сервер `prisma`, доступний у цій сесії, надає лише `mcp__prisma__authenticate` / `complete_authentication` і **потребує інтерактивної автентифікації**. Його інструментарій орієнтований на **Prisma Postgres / платформу** (Console, `create-db`, Management API, Accelerate). Цей проєкт використовує **self-hosted локальний Postgres через driver adapter**, тож платформний MCP має тут **обмежену цінність для аудиту** — провіженінг/керування хмарною БД не застосовні.

Я **не виконував автентифікацію** (це підключення до зовнішнього сервісу Prisma). Якщо потрібні платформні фічі (Prisma Postgres, Accelerate) — можу запустити `mcp__prisma__authenticate` за вашим підтвердженням.

---

## Рекомендований порядок дій

1. **M1** — закріпити однакові версії Prisma, `npm i`, `prisma generate` *(5 хв)*.
2. **M3** — додати `postinstall: prisma generate` *(2 хв)*.
3. **M2** — вирішити стратегію рантайму (tsx vs `node dist`) і привести скрипти/конфіг у відповідність.
4. **L1–L4** — за бажанням, у міру торкання відповідних модулів.
5. **I1** — `git rm --cached` для stray wasm-файлів.
