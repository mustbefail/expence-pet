# Backend Plan — Points & Multiplier Engine (Budgets)

> **⚠️ SUPERSEDED (2026-05-31)** by **`docs/stage-5-shop-economy-plan.md`** (Stage 5 v4, Scope B): the engine is folded in there, rewritten to **pure ORM** (no raw SQL) with settlement decided (idempotent `MonthlySettlement` via `createMany({skipDuplicates})`). **Do NOT implement from this file** — §4 below proposes `$queryRaw` / `SELECT COUNT(DISTINCT …)` and leaves settlement undecided, both of which contradict the current plan and the owner no-raw-SQL rule. Kept only as historical context for the formulas (whitepaper §4.3–4.5).
>
> **Статус:** ~~план (pending)~~ → SUPERSEDED.
> **Принцип:** розрахунок очок і множників — доменна бізнес-логіка, рахується ВИКЛЮЧНО на бекенді (єдине джерело правди). Фронтенд лише відображає пораховані бекендом значення; жодного дублювання формул на клієнті.
> **Джерело правди формул:** `docs/whitepaper.md` §4.3–4.5.

## 1. Проблема

`User.points` існує в схемі, але бекенд **нічим не нараховує очки** і не рахує множники. Whitepaper повністю специфікує формули, але вони ніде не реалізовані. Під час Phase 5 web-редизайну зʼявилася спокуса порахувати `SpendMultiplier`/`HonestyMultiplier`/`MonthlyPoints` на фронтенді — відхилено: це бізнес-логіка, її місце в API.

## 2. Формули (з whitepaper §4.3–4.5)

**SpendMultiplier** — за часткою `spent / budget`:

| Витрачено від бюджету | Множник |
|---|---|
| ≤ 50% | 1.5× |
| ≤ 80% | 1.2× |
| ≤ 100% | 1.0× |
| ≤ 120% | 0.5× |
| > 120% | 0.2× |

**HonestyMultiplier** — за часткою активних днів `activeDays / denominatorDays`:

| Частка активних днів | Множник |
|---|---|
| ≥ 80% | 1.2× |
| ≥ 50% | 1.0× |
| ≥ 30% | 0.7× |
| < 30% | 0.4× |

**Підсумок:** `MonthlyPoints = round(budget × SpendMultiplier × HonestyMultiplier)`.

**Denominator для HonestyMultiplier:**
- Минулий (завершений) місяць — повна кількість днів місяця.
- Поточний місяць — кількість днів, що минули (інакше на початку місяця показник штучно занижений). Поточний місяць — це **проєкція** (`isFinal: false`), не остаточне нарахування.

**Анти-геймінг:** усі вхідні дані рахуються лише за **реальними витратами**. Консультації радника / враження / рефлексії на очки не впливають (whitepaper §4.7).

## 3. Вхідні дані (server-side через Prisma)

Для місяця `YYYY-MM` і `userId`:
- `budget` — `Budget.amount` для (userId, month). Якщо немає — summary недоступний (немає бази для множника).
- `spent` — `prisma.expense.aggregate({ where: { userId, date in [monthStart, monthEnd) }, _sum: { amount } })`. **Жодного обмеження на 100 записів** (фронтенд-кап більше не релевантний — бекенд агрегує все).
- `activeDays` — кількість унікальних днів місяця з ≥1 витратою. Prisma: `groupBy({ by: ['date'], where: {...} })` або `SELECT COUNT(DISTINCT date::date)` raw.
- `daysInPeriod` — повна кількість днів місяця (минулий) або днів, що минули (поточний).

## 4. API

Новий ендпоінт у модулі `budgets` (3-шарова архітектура: routes → service → repository):

| Метод | Маршрут | Призначення |
|---|---|---|
| `GET` | `/budgets/:month/summary` | Повертає пораховані бекендом значення для місяця. |

**Response (нова Zod-схема `budgetSummarySchema` у `packages/shared`):**

```ts
{
  month: string;            // YYYY-MM
  budget: number;           // ліміт
  spent: number;            // сума реальних витрат за місяць
  activeDays: number;
  daysInPeriod: number;     // повний місяць (past) / днів минуло (current)
  spendMultiplier: number;  // 1.5 / 1.2 / 1.0 / 0.5 / 0.2
  honestyMultiplier: number;// 1.2 / 1.0 / 0.7 / 0.4
  monthlyPoints: number;    // round(budget × spend × honesty) — проєкція
  isFinal: boolean;         // true для завершеного місяця, false для поточного
}
```

Якщо бюджет на місяць не встановлено → `404` або `{ summary: null }` (узгодити з рештою budgets-ендпоінтів; решта повертає `{ budget: null }`, тож тут — `{ summary: null }`).

**Шар обчислень:** `budgets.service.computeSummary(userId, month)` викликає repository для агрегатів (spent, activeDays), застосовує lookup-таблиці множників (mapping, а не if/switch — конвенція CLAUDE.md), повертає DTO. Lookup-таблиці тримати в `*.constants.ts`.

## 5. Нарахування очок на баланс (settlement)

Whitepaper: «наприкінці місяця нараховуються очки». Summary-ендпоінт лише **рахує/проєктує** — він НЕ змінює `User.points`. Окремий крок нарахування:

- **Опція A (рекомендована для MVP):** ідемпотентна settlement-операція на перший запит у новому місяці або через cron на межі місяця — нараховує `MonthlyPoints` завершеного попереднього місяця в `User.points` рівно один раз. Потрібна позначка «місяць X нараховано» (нова таблиця `MonthlySettlement(userId, month, points, settledAt)` з `@@unique([userId, month])` для ідемпотентності).
- **Опція B:** ручний/відкладений — поза MVP.

Деталь settlement-механізму узгодити окремо; для першого етапу достатньо summary-ендпоінта (проєкція), а нарахування на баланс — наступним підкроком. Прив'язка до roadmap: етап гейміфікації + етап автоматизації (cron).

## 6. Тести (vitest, мокнутий Prisma)

- `computeSummary` — табличні тести меж множників (50/80/100/120% для spend; 30/50/80% для honesty), round у MonthlyPoints, приклад із whitepaper (budget 10000, spent 7500, 20/30 днів → 12000).
- Поточний vs минулий місяць (denominator).
- Відсутній бюджет → null.
- Settlement (якщо реалізовано) — ідемпотентність (повторний виклик не дублює очки).

## 7. Інтеграція з фронтендом (після бекенду)

Коли ендпоінт готовий:
- `packages/shared` отримує `budgetSummarySchema` + тип.
- `apps/web/src/features/budgets/api.ts`: `useBudgetSummary(month)` (TanStack Query поверх `GET /budgets/:month/summary`).
- Додати `apps/web/src/features/budgets/components/multiplier-breakdown.tsx` — **суто презентаційний**, приймає пораховані бекендом `spendMultiplier`/`honestyMultiplier`/`monthlyPoints`/`isFinal`, нічого не рахує. Підключити на `/budgets` (поточний місяць, `isFinal=false`) і `/budgets/[month]`.
- Лейбл: для `isFinal=false` — «прогноз за місяць», для `isFinal=true` — «нараховано».

Це закриває acceptance Phase 5 «Multiplier breakdown показує SpendMultiplier + HonestyMultiplier правильно» — але вже з коректним джерелом даних.

## 8. Що НЕ робимо

- ❌ Жодного розрахунку множників/очок на фронтенді.
- ❌ Не чіпаємо `User.points` із summary-ендпоінта (тільки settlement змінює баланс).
- ❌ Не вводимо клієнтський кап на 100 витрат для spent — бекенд агрегує повністю.
