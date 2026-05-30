# План: редизайн моделі категорій (Варіант C) + аудит-фікси Prisma

**Статус:** `pending approval` (консенсус досягнуто; очікує схвалення ВИКОНАННЯ від користувача)
**Режим:** deliberate (міграція БД, видалення таблиці, перенесення даних, контракт API)
**Дата:** 2026-05-30
**Походження:** аудит `docs/prisma-audit-2026-05-30.md` + дизайн-консультація щодо моделі категорій.

**Консенсус (ralplan):** Planner → Architect = SOUND-WITH-CHANGES (5 правок внесено: cascade user-delete, orphan-cleanup, tx-aware deleteAndReassign, ADR-реверт, ai.service перелічено) → Critic ITERATE×2 (11 знахідок) → усі внесено, фінальний `SELECT INTO STRICT` фікс застосовано = умова Critic APPROVE виконана. **Виконання НЕ розпочато** — це планувальний артефакт.

---

## RALPLAN-DR

### Принципи (Principles)
1. **Цілісність на рівні БД понад логіку застосунку** — інваріанти, які можна виразити констрейнтами/FK, мають бути в схемі, а не лише в коді.
2. **Без дрейфу схеми** — кожен об'єкт БД представлений у `schema.prisma`; `migrate diff` лишається чистим (як зафіксував аудит).
3. **Контракт API незмінний для клієнтів** — web/mobile не мають змінюватись через внутрішній редизайн (zero client churn).
4. **Безпека даних** — жоден рядок не втрачається; міграція оборотна на рівні бекапу, backfill перевіряється перед деструктивними кроками.
5. **Розділення потоків** — редизайн (Part A) і аудит-фікси (Part B) незалежні; провал одного не блокує інший.

### Драйвери рішення (Decision Drivers)
1. Усунути поліморфність/багатозначність `UserCategory` і неможливість чистого DB-констрейнту унікальності назв на юзера (корінь L4).
2. Спростити гарячий шлях `ExpensesService.create` (прибрати гілку default/user + upsert + транзакцію).
3. Зберегти стабільність контракту API (`isDefault`/`isBase`) і незмінність клієнтів.

### Розглянуті варіанти (Options)
- **A. Статус-кво** (одна таблиця + `isDefault` + join `UserCategory`). ➕ нуль роботи. ➖ лишає корінь L4, мертвий `UserCategory` для дефолтних, неможливість per-user unique. **Інвалідовано:** не вирішує задачу.
- **B. Дві таблиці** (`DefaultCategory` + `UserCategory`). ➕ інтуїтивне розділення. ➖ поліморфний FK у `Expense` (2 nullable стовпці + CHECK поза схемою → дрейф; складніші запити). **Інвалідовано:** порушує принципи 1 і 2.
- **C. Одна таблиця + `userId?` (власник)** ⭐ — `userId NULL`=дефолтна, інакше=власник; `@@unique([userId,title])`; видалити `UserCategory`; `isDefault` віддавати похідним. ➕ один FK, чистий констрейнт унікальності для власних, спрощення коду, контракт стабільний. ➖ міграція даних + переписати тести; `NULLS DISTINCT` не дедуплікує дефолтні (покриває seed). **Обрано.**

---

## Part A — Редизайн категорій (Варіант C)

### A1. Схема (`apps/api/prisma/schema.prisma`)
```prisma
model Category {
  id     Int     @id @default(autoincrement())
  title  String
  userId String? @map("user_id")     // null = дефолтна/глобальна; інакше — власник
  isBase Boolean @default(false)

  user     User?     @relation(fields: [userId], references: [id], onDelete: Cascade)
  expenses Expense[]

  @@unique([userId, title])
  @@index([userId])
  @@map("categories")
}
// видалити: isDefault; видалити модель UserCategory повністю
```
- `User`: прибрати `userCategories UserCategory[]`, додати `categories Category[]`.
- `Expense.category` — **без змін** (`categoryId Int → Category.id`, лишається `onDelete: Restrict`).

> **A1.1 — Каскадна топологія (рішення після Architect-рев'ю).**
> `Category.userId` = `onDelete: Cascade` (категорії належать юзеру). АЛЕ при `DELETE user` це спрацьовує одночасно з каскадом `Expense.userId` (Cascade) і впирається в `Expense.categoryId` **RESTRICT** → видалення юзера може впасти (order-dependent).
> **Рішення (app-level, явне, не покладається на семантику deferral Postgres):** переписати `UserService.delete` на впорядковану транзакцію. Інваріант, що це безпечно: категорію, яку володіє U, можуть посилатися **лише витрати U** (guard у expense create/update пускає тільки `userId=me` або `userId=null`).
> `SetNull` для `Category.userId` **відхилено** — промоутив би приватну категорію видаленого юзера в глобальну дефолтну (витік даних). `Expense.categoryId → NoAction` лишаємо як можливий DB-рівневий захист «на потім», але основний фікс — app-level (перевірити на живій БД).

### A2. Міграція даних — МЕХАНІКА (правки Critic #1/#2/#3)

**Чому не просто `migrate dev`:** Prisma генерує **один** атомарний `migration.sql` і застосовує його одразу — «вставити між кроками» неможливо. Якщо запустити як є, Prisma зробить `DROP COLUMN isDefault` / `DROP TABLE user_categories` **до** будь-якого backfill → дані власності втрачено.

**Процедура (обов'язкова послідовність):**
1. Відредагувати `schema.prisma` (A1).
2. `npx prisma migrate dev --create-only --name categories_ownership` — згенерувати, **НЕ застосовувати**.
3. **Вручну** відредагувати згенерований `migration.sql` так, щоб увесь файл був ОДНІЄЮ транзакцією (Postgres DDL транзакційний) у точному порядку:

```sql
BEGIN;
-- (Prisma) 1. ADD COLUMN "user_id" TEXT;  -- nullable, ще без FK/індексу

-- (РУЧНЕ) 2. BACKFILL власників із user_categories (читає таблицю ДО її DROP!)
UPDATE "categories" c SET "user_id" = uc."user_id"
FROM "user_categories" uc
WHERE uc."category_id" = c."id" AND c."isDefault" = false;

-- (РУЧНЕ) 2b. ORPHAN CLEANUP: не-дефолтні з 0 зв'язків (Critic #1 — base шукаємо ЛИШЕ по isBase,
--     як robocький findBaseCategory; асерт, що base єдина й не NULL, інакше ABORT)
DO $$
DECLARE base_id INT;
BEGIN
  -- STRICT: PL/pgSQL кидає NO_DATA_FOUND (0 рядків) або TOO_MANY_ROWS (>1).
  -- Без STRICT мовчки взяв би перший рядок — саме тому потрібен STRICT (Critic, звірено з докою Postgres).
  SELECT id INTO STRICT base_id FROM "categories" WHERE "isBase" = true;
  UPDATE "expenses" SET "category_id" = base_id
   WHERE "category_id" IN (SELECT id FROM "categories" WHERE "isDefault"=false AND "user_id" IS NULL);
  DELETE FROM "categories" WHERE "isDefault"=false AND "user_id" IS NULL;
END $$;

-- (РУЧНЕ) 2c. КОНТРОЛЬ: жодна expense не лишилась без категорії
DO $$ BEGIN
  IF EXISTS (SELECT 1 FROM "expenses" WHERE "category_id" IS NULL) THEN
    RAISE EXCEPTION 'Orphaned expenses after backfill'; END IF;
END $$;

-- (Prisma) 3. CREATE UNIQUE INDEX (user_id,title); CREATE INDEX (user_id);
--             ADD CONSTRAINT FK user_id -> users(id) ON DELETE CASCADE;
--             DROP COLUMN "isDefault"; DROP TABLE "user_categories";
COMMIT;
```
4. `npx prisma migrate dev` (локально) — застосувати. **Prod:** закомітити цю міграцію і застосувати через `npx prisma migrate deploy` (зараз у проєкті лише `db:migrate=migrate dev` — для prod додати окремий крок/скрипт).

- **Pre-flight (перед застосуванням):** `pg_dump` бекап; SELECT-перевірка `SELECT category_id, count(*) FROM user_categories GROUP BY category_id HAVING count(*)>1` для не-дефолтних — має бути порожньо (інакше неоднозначний власник → ручне рішення).
- **Rollback (Missing #1):** увесь файл у `BEGIN/COMMIT` → будь-яка помилка (напр. `CREATE UNIQUE INDEX` на дублі) відкочує всю міграцію; стан БД лишається консистентним. `pg_dump` — лише на випадок логічної (не транзакційної) проблеми, виявленої постфактум.
- **Свіжа/незасіяна БД (Missing #3):** на новій БД (`migrate deploy` ще до `db:seed`) категорій 0 → усі UPDATE/DELETE no-op, асерти проходять. Безпечно.
- Існуючі `id` зберігаються (ALTER in-place) → посилання `expenses.category_id` не ламаються.

### A3. `user.service.ts` — signup ⭐ + delete (знахідки sweep + Architect)
- **`create` (signup):** прибрати з транзакції блок `findMany({isDefault:true})` + `userCategory.createMany`. Реєстрація = лише створення юзера (дефолтні видимі глобально через `userId IS NULL`). Транзакція стає простим `create`.
- **`delete` ⭐ (блокер Architect):** замінити голий `user.delete` на впорядковану транзакцію, щоб обійти конфлікт Cascade↔RESTRICT:
  ```ts
  return this.prisma.$transaction(async (tx) => {
    await tx.expense.deleteMany({ where: { userId } });   // 1) витрати юзера
    await tx.category.deleteMany({ where: { userId } });   // 2) його власні категорії (вже без витрат)
    return tx.user.delete({ where: { id: userId } });      // 3) сам юзер (каскади вже порожні)
  }).catch(handlePrismaError);
  ```

### A4. `categories.repository.ts`
- `getUserCategories`: `where: { OR: [{ userId }, { userId: null }] }`.
- `create`: `category.create({ data: { ...data, userId } }).catch(handlePrismaError)` (без транзакції; `@@unique`→P2002→Conflict).
- замінити `findUserCategory` на скоуплений `findOwnedCategory(userId, id)` = `findFirst({ where: { id, userId } })`.
- `findBaseCategory`: `findFirst({ where: { isBase: true, userId: null } })`.
- **`deleteAndReassign(userId, categoryId, baseId)` (новий tx-aware метод, правка Architect):** транзакція живе в **репозиторії** (він тримає `this.prisma`, сервіс — ні). Один метод: `$transaction` → `expense.updateMany({where:{categoryId,userId},data:{categoryId:baseId}})` потім `category.delete({where:{id:categoryId}})`. Чинить латентний баг (reassign+delete без транзакції). `reassignExpenses` поглинається цим методом.

### A5. `categories.service.ts`
- `update`/`delete`: брати `findOwnedCategory(userId, id)`; прибрати перевірки `isDefault` (дефолтні не співпадуть з `userId`); лишити `isBase`-guard; `delete` викликає `repository.deleteAndReassign(userId, id, base.id)` (base = «Інше», `isBase=true, userId=null`).

### A6. `expenses.service.ts`
- `create`: один guard `findFirst({ where: { id: categoryId, OR: [{userId},{userId:null}] } })` → далі `expense.create`. Прибрати гілку `isDefault`, `userCategory.upsert`, транзакцію.
- **Звірено (Critic #2):** `userCategory.upsert` на дефолтних створював лише **надлишковий** join-рядок; `getUserCategories` і так повертає всі `userId IS NULL` дефолтні незалежно від нього, і **жоден** інший читач (ai/agent/points) лічильник `user_categories` не споживає (підтверджено grep). Тож видалення upsert зберігає видимість — не зміна семантики.
- `update`: аналогічно прибрати default-гілку з `userCategory.upsert`/транзакцією; лишити перевірку доступу до нової категорії тим самим guard-ом.

### A7. `categories.routes.ts` — мапінг відповіді (контракт)
Сервіс повертає рядки з `userId`/`isBase`. Додати мапер → `{ id, title, isBase, isDefault: row.userId === null }`, щоб `categorySchema` лишилась незмінною. `userId` назовні **не** віддаємо.

### A8. Seed (`prisma/seed.ts`) — закриває L4
Ідемпотентно, без `deleteMany`:
```ts
for (const c of DEFAULT_CATEGORIES) {
  const exists = await prisma.category.findFirst({ where: { title: c.title, userId: null } });
  if (!exists) await prisma.category.create({ data: { ...c, userId: null } });
}
```

### A9. Shared / клієнти / суміжні читачі — БЕЗ ЗМІН (звірено sweep)
- `packages/shared/src/schemas/category.ts` — лишається (`isDefault`,`isBase` похідні в API).
- `apps/web/.../categories/page.tsx` (`cat.isDefault`), `apps/web/src/features/categories`, `apps/web/src/shared/category/*`, `apps/mobile/src/features/categories/*` — **не чіпаємо** (контракт стабільний). Перевірити типчек після build.
- **`apps/api/src/modules/ai/ai.service.ts`** (читає лише `expense.category.title` через relation) — звірено Architect-ом: **не зачіпається**. Перелічено для повноти.

### A10. Тести (переписати під нову модель) — шляхи: `src/modules/*/__tests__/*.service.test.ts`
- `categories/__tests__/categories.service.test.ts` — мок-об'єкт repo: замінити `findUserCategory`→`findOwnedCategory`, `reassignExpenses`→`deleteAndReassign`, лишити `getUserCategories`/`findBaseCategory`; `isDefault`-кейси замінити на `userId`-скоуп.
- `expenses/__tests__/expenses.service.test.ts` — прибрати `userCategory` моки; новий guard-флоу create/update.
- `user/__tests__/user.service.test.ts` — прибрати очікування `findMany({isDefault:true})`/`userCategory.createMany` (signup = лише user); **розширити** `mockTransaction`-`tx`, щоб для тесту delete експонував `expense.deleteMany`/`category.deleteMany`/`user.delete`.

---

## Part B — Аудит-фікси

> **Sequencing з Part A (Critic Major #1):** Part A і B незалежні ЛОГІЧНО, але **не** на межі `prisma generate`. Жорсткий порядок: A1 (схема) → A2 (`migrate dev` — регенерує клієнт) → A3–A8 (код) → typecheck. Код A7/A6 (`row.userId`) не скомпілюється проти СТАРОГО клієнта. Якщо Part B йде першим окремо — ок; якщо після/разом з A — M1 (`prisma generate`) запускати **після** того, як A1-схема на місці.

- **M1** version skew: закріпити `prisma`/`@prisma/client`/`@prisma/adapter-pg` на `7.8.0`; `npm i`; `prisma generate` (після A1, якщо в одній сесії).
- **M2** runtime: `build`→`tsc --noEmit`; `start`→`tsx src/server.ts` (узгоджено з Dockerfile.dev). `build` лишаємо для turbo.
- **M3**: `apps/api/package.json` → `"postinstall": "prisma generate"`.
- **L1**: `plugins/prisma.ts` читає `env.DATABASE_URL` з `@/config/env` (не сирий `process.env`); опц. створювати adapter усередині плагіна.
- **L3**: `prisma-error.ts` → фабрики (`() => new NotFoundError()`); додати `P2003 → ConflictError`. **Нюанс (Critic Missing #4):** на шляху user-delete `P2003` тепер не має виникати (A3 впорядкований delete) — якщо виникне, це **серверний баг**, а не клієнтський конфлікт; не маскувати його 409 у цьому контексті (мапінг застосовний до create/update категорій, де `P2003`/`P2002` справді про конфлікт даних).
- **I1**: `git rm --cached apps/api/generated/prisma/wasm-*.mjs`.
- **L4** — поглинуто A8.
- **НЕ робимо зараз:** `isDefault`/`isBase` `@map` (camelCase колонки) — нова знахідка sweep, потребує rename-міграції, поза обсягом; зафіксувати на потім.

---

## Pre-mortem (3 сценарії провалу)
1. **Backfill втрачає власника / неоднозначний.** Не-дефолтна категорія з **0** зв'язків → осиротіла: НЕ лишати `NULL` (промоут у глобальну дефолтну = витік!), а **видалити** після переприсвоєння її витрат на base (крок 2b). З **>1** зв'язком → неоднозначний власник. **Мітигація:** перед міграцією SELECT `HAVING count(*) > 1` (має бути порожньо; інакше ручне рішення); крок 2b видаляє `count=0`; на проді — обов'язковий `pg_dump`; backfill+DROP в одній транзакції; контрольний `SELECT count(*) FROM categories WHERE user_id IS NULL` має дорівнювати кількості дефолтних (12).
2. **Unique-індекс падає на існуючих даних.** Дублі `(user_id,title)` серед власних або колізія після backfill. **Мітигація:** dev-дані = 1 власна (безпечно); крок-перевірка дублів перед `CREATE UNIQUE INDEX`; на проді — попередній звіт дублів і їх ручне злиття.
3. **Контракт зламано непомітно** (відповідь без `isDefault`, або фронт читає видалене поле). **Мітигація:** мапер A7 + інтеграційний тест роуту `/categories/all`, що відповідь матчить `categorySchema`; `npm run build` усього монорепо (web+mobile типчек) у регресії.

## Розширений тест-план
- **Unit:** categories.service (create dup→Conflict, update/delete власної vs дефолтної=NotFound, delete base=BadRequest, reassign→base), expenses.service (create/update з власною/дефолтною/чужою категорією), user.service (signup без категорій).
- **Integration:** роути `/categories/*` та `/expenses/*` через `app.inject`; перевірка `categorySchema` у відповіді; ізоляція між двома юзерами (A не бачить/не редагує категорії B).
- **User-delete ⭐ (правка Architect):** створити юзера U, його власну категорію C, витрату E(на C); видалити U → успіх, без orphan/FK-помилки; C і E зникли, дефолтні цілі.
- **Migration:** на копії dev-БД — застосувати, перевірити 12 дефолтних `user_id IS NULL`, власні з правильним власником, осиротілі (0 зв'язків) видалені, `user_categories` відсутня, expenses не осиротіли.
- **Regression:** `npm run typecheck` + `npm test` (vitest) + `prisma validate` + `migrate diff` (no drift) + lint. `npm run build` (turbo) — best-effort (web/mobile важкі); **load-bearing** для контракту = `npm run typecheck` усіх воркспейсів.
- **Observability (deliberate, Critic Missing #5):** міграція логує кількість backfill-нутих/видалених рядків (через `RAISE NOTICE`); `UserService.delete` логує id юзера + к-сть видалених expenses/categories (`app.log`/повернений результат) для аудиту видалень.

## Acceptance Criteria (механічно перевірювані — Critic Major #3)
- [ ] `schema.prisma`: `Category.userId String?`, `@@unique([userId,title])`, `@@index([userId])`, нема `isDefault`, нема моделі `UserCategory` → `npx prisma validate` exit 0.
- [ ] Міграція застосовується; пост-стан (SQL-асерти): `SELECT count(*) FROM categories WHERE user_id IS NULL` = 12 (дефолтні); `SELECT count(*) FILTER (WHERE "isBase") FROM categories` = 1; `SELECT to_regclass('user_categories')` = NULL (таблиці нема); `SELECT count(*) FROM expenses WHERE category_id IS NULL` = 0; `prisma migrate diff --from-config-datasource --to-schema prisma/schema.prisma --exit-code` → 0 (no drift).
- [ ] `GET /categories/all` (через `app.inject`) → кожен елемент парситься `categorySchema.parse()` без помилки (`isDefault` присутнє = `userId===null`). `git diff --stat apps/web apps/mobile` → порожньо (клієнти не змінювались).
- [ ] signup не створює категорій-зв'язків (тест: після `create` `count(user-owned categories)`=0); новий юзер у `/categories/all` бачить 12 дефолтних.
- [ ] expense create/update працює з дефолтною і власною категорією; чужа/неіснуюча → NotFound.
- [ ] create власної з наявною назвою → 409 Conflict (P2002).
- [ ] delete власної → витрати переприсвоєні на «Інше» (isBase), у транзакції; delete дефолтної/base заборонено.
- [ ] **delete юзера, який володіє категорією з витратами → успіх, без FK-помилки; категорії+витрати юзера видалені, дефолтні цілі.**
- [ ] seed ідемпотентний (двічі поспіль без помилки FK).
- [ ] Part B: `npx prisma --version` → CLI==client==7.8.0; `grep postinstall apps/api/package.json`; `start`/`build` оновлені; плагін імпортує `env`; `prisma-error.ts` — фабрики + `P2003`; `git ls-files apps/api/generated` → порожньо.
- [ ] `npm run typecheck` (усі воркспейси) + `npm test` + lint — зелені; `npm run build` (turbo) — best-effort.

## ADR
- **Рішення:** Варіант C — одна таблиця `Category` з nullable-власником `userId`, видалити `UserCategory`, `isDefault` як похідне в API.
- **Драйвери:** цілісність FK, чистий per-user unique, спрощення гарячого шляху, стабільність контракту.
- **Альтернативи:** A (статус-кво) — лишає корінь L4; B (дві таблиці) — поліморфний FK + дрейф.
- **Чому обрано:** вирішує корінь L4 на рівні БД (A не може), прибирає мертвий код у гарячому шляху; канонічний owner-патерн (як `expenses`). **Чесне застереження:** C — це **реверт** дизайну, який проєкт уже мав (`20260221082539`, owner-FK з Cascade) і відкинув заради join-таблиці (`20260222100301`). Безпечно повертатись, бо тепер: (1) user-delete явно впорядкований у транзакції, (2) category-delete переприсвоює витрати на base. Це **не** строго домінантний вибір — є реальний tradeoff (нижче).
- **Tradeoff (виявив Architect):** безпечне видалення юзера vs DB-рівнева per-user унікальність не співіснують «безкоштовно» під одним owner-FK: `Cascade` форсує колізію з `Expense RESTRICT` (нейтралізуємо app-level порядком у `UserService.delete`); `SetNull` витікав би приватні категорії в глобальні. Обрано `Cascade` + явний порядок видалення.
- **Наслідки:** одна міграція з ручним backfill + orphan-cleanup; переписати 3 тест-файли + новий user-delete тест; signup і user-delete у `UserService` змінюються; клієнти без змін. `NULLS DISTINCT` не дедуплікує дефолтні (покрито seed).
- **Follow-ups:** `@map` для `isDefault`/`isBase`→прибрано разом з `isDefault`; (опц.) RLS для DB-рівневої ізоляції; (опц.) `HiddenDefault` якщо знадобиться ховати дефолтні.
