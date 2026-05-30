# План реалізації: редизайн Reflection-системи

> Статус: **план** (код не пишемо в цій ітерації).
> Контекст: оновлено whitepaper §4.7. Цей документ описує, як реалізувати новий дизайн.
> Заземлено на реальну схему `apps/api/prisma/schema.prisma` та модуль `apps/api/src/modules/ai`.

## 1. Що змінюється

| Було | Стало |
|---|---|
| Pre-purchase **стоп-екран** перериває реальний запис витрати при перевищенні порога | **Радник на вимогу**: окрема консультація *до* покупки, без створення реальної витрати |
| «Відкласти на 24 год» → чернетка витрати | Прибрано. Замість цього — **лог рішень** радника (купив / утримався) |
| Post-purchase 😊/😐/😞 через N днів | **Без змін** (зберігається), плюс додається **миттєве враження** при записі витрати |

**Принцип єдиної сутності:** радник — це не новий агент, а наявний AI-компаньйон (§4.8) у режимі консультації. Повторно використовуємо `AiService`, спостереження та tool `save_observations`.

**Анти-геймінг (явно):** показник «утримано завдяки раднику» — суто **довідковий**. Він НЕ впливає на `points` / SpendMultiplier / HonestyMultiplier. Очки рахуються тільки за реальними витратами. Інакше консультацію з фейковою сумою можна було б позначити «утримано» і накрутити заощадження.

## 2. Модель даних (Prisma)

Усі додавання — зворотно сумісні (нові моделі + nullable-поля). Дотримуємось наявних конвенцій: `@map` snake_case, `@default(uuid())`, `onDelete: Cascade`, складені індекси.

### 2.1 Нова модель — лог рішень радника

```prisma
enum AdviceVerdict {
  CAUTION
  OK
}

enum AdviceOutcome {
  PENDING
  BOUGHT
  WITHHELD
}

model PurchaseAdvice {
  id          String         @id @default(uuid())
  userId      String         @map("user_id")
  amount      Decimal        @db.Decimal(10, 2)   // передбачувана сума (НЕ реальна витрата)
  categoryId  Int            @map("category_id")
  description String?
  adviceText  String         @map("advice_text")  // порада компаньйона
  verdict     AdviceVerdict
  outcome     AdviceOutcome  @default(PENDING)
  linkedExpenseId String?    @unique @map("linked_expense_id") // якщо купив і вніс витрату
  createdAt   DateTime       @default(now()) @map("created_at")
  resolvedAt  DateTime?      @map("resolved_at")

  user           User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  category       Category @relation(fields: [categoryId], references: [id])
  linkedExpense  Expense? @relation(fields: [linkedExpenseId], references: [id], onDelete: SetNull)

  @@index([userId, createdAt])
  @@index([userId, outcome])
  @@map("purchase_advices")
}
```

### 2.2 Розширення `Expense` — миттєве враження

```prisma
enum ExpenseImpression {
  NEEDED     // потрібне
  IMPULSE    // імпульс
  REWARD     // винагорода
  NEUTRAL    // нейтрально
}

model Expense {
  // ...наявні поля...
  impression  ExpenseImpression?              // nullable — враження опційне
  reflection  ExpenseReflection?              // зв'язок з відкладеною перевіркою
  linkedAdvice PurchaseAdvice?                // зворотний бік linkedExpenseId
}
```

### 2.3 Нова модель — відкладена post-purchase перевірка

Зараз post-purchase існує тільки в доках. Виносимо в окрему модель (Regret Heatmap читає звідси: категорія × місяць × `REGRET`).

```prisma
enum ReflectionSentiment {
  SATISFIED  // 😊
  NEUTRAL    // 😐
  REGRET     // 😞
}

model ExpenseReflection {
  id          String               @id @default(uuid())
  expenseId   String               @unique @map("expense_id")
  sentiment   ReflectionSentiment?                       // null доки не відповіли
  dueAt       DateTime             @map("due_at")        // expense.date + N днів
  answeredAt  DateTime?            @map("answered_at")
  createdAt   DateTime             @default(now()) @map("created_at")

  expense Expense @relation(fields: [expenseId], references: [id], onDelete: Cascade)

  @@index([dueAt, answeredAt])
  @@map("expense_reflections")
}
```

### 2.4 Зворотні зв'язки (обов'язкові для Prisma)

Prisma вимагає обидві сторони кожного relation:

```prisma
model User {
  // ...
  purchaseAdvices PurchaseAdvice[]
}

model Category {
  // ...
  purchaseAdvices PurchaseAdvice[]   // зворотний бік PurchaseAdvice.category
}
```

> `Expense` уже отримує зворотні сторони в §2.2 (`reflection ExpenseReflection?`, `linkedAdvice PurchaseAdvice?`).

### 2.5 Що НЕ змінюється

- `AiObservation` (вага + decay) і `AiComment` — без змін. Радник пише спостереження через наявний pipeline `save_observations`.
- `Budget` — радник читає поточний бюджет для контексту поради.

## 3. API (модуль `reflection`, 3-шарова архітектура)

Новий модуль `apps/api/src/modules/reflection/` за патерном інших модулів (`*.routes.ts`, `*.service.ts`, `*.repository.ts`, `*.schema.ts`). LLM-виклики **делегуємо в `AiService`** (не дублюємо Anthropic-логіку).

### 3.1 Радник

| Метод | Маршрут | Призначення |
|---|---|---|
| `POST` | `/reflection/advice` | Body `{ amount, categoryId, description? }`. Викликає компаньйона в режимі консультації, повертає `{ id, adviceText, verdict }`, зберігає `PurchaseAdvice(outcome=PENDING)`. Опційно SSE-стрім (як `ai`-модуль). |
| `PATCH` | `/reflection/advice/:id/outcome` | Body `{ outcome: BOUGHT \| WITHHELD, linkedExpenseId? }`. Виставляє `resolvedAt`. |
| `GET` | `/reflection/advice` | Лог рішень + агрегат `withheldTotal` (довідковий). |

### 3.2 Миттєве враження

Розширюємо наявні схеми створення/оновлення витрати (`expenses` модуль) полем `impression?` — щоб не плодити окремий ендпоінт і тримати єдину форму.

- `POST /expenses` та `PATCH /expenses/:id` — приймають опційне `impression`.
- (Альтернатива, якщо потрібен окремий потік: `PATCH /expenses/:id/impression`.) **Рекомендація:** розширити наявні схеми.

### 3.3 Post-purchase перевірка

| Метод | Маршрут | Призначення |
|---|---|---|
| `GET` | `/reflection/checks/pending` | Перевірки з `dueAt <= now` і `answeredAt = null`. |
| `PATCH` | `/reflection/checks/:id/answer` | Body `{ sentiment }`. Виставляє `answeredAt`. |

Створення `ExpenseReflection(dueAt = expense.date + N днів)` — на момент створення витрати (сервісом) або фоновим джобом. Узгоджується з roadmap: пуші — етап 7, автоматизація — етап 9.

## 4. Інтеграція з AI (повторне використання)

- `AiService` отримує варіант системного промпта **для консультації**: «ти оцінюєш ПЕРЕДБАЧУВАНУ покупку, дай коротку пораду українською + вердикт CAUTION/OK». Повторно використати `buildSystemPrompt` (характер + гендер компаньйона) і `extractTags` + matching спостережень.
- `tool_choice` із `save_observations` лишається — радник теж навчає пам'ять (напр. «схильність до імпульсивного шопінгу»).
- Модель — `env.ANTHROPIC_MODEL`, як у `ai`-модулі.
- Вердикт `CAUTION/OK` повертає сам інструмент або витягуємо з відповіді (визначити на етапі реалізації; перевага — окреме tool-поле, щоб не парсити текст).

## 5. Спільні схеми (`packages/shared`)

Єдине джерело правди для валідації (як `aiCommentSchema`, `aiObservationSchema`):

- `purchaseAdviceSchema` (create / outcome / response)
- `expenseImpressionEnum` — додати в схему витрати
- `reflectionCheckSchema` (answer)

## 6. Фронтенд

Наявний навлінк-плейсхолдер `apps/web/src/shared/layout/nav-config.ts` (`id: 'reflections'`, `href: '/reflections'`) розкладається на:

- **«Порадитися»** — окремий вхід, **не** центральна кнопка «+». Форма передбачуваної витрати → відповідь компаньйона (стрім) → кнопки підсумку (купив / утримався).
- **Лог рішень** — список консультацій + блок «утримано завдяки раднику» (довідковий).
- **Враження** — поле в формі витрати (chip-вибір: потрібне / імпульс / винагорода / нейтрально).
- **Post-purchase** — промпт 😊/😐/😞 + Regret Heatmap (вже в аналітиці §4.10).

Mobile (`apps/mobile`) — дзеркалить ту саму розкладку.

## 7. Міграція та сумісність

- Одна Prisma-міграція: `add_reflection_system`.
- Усі додавання nullable / нові таблиці → наявні дані не ламаються.
- `generated/prisma` перегенерувати (`prisma generate`).

## 8. Маппінг на roadmap

- **Етап 4 (Reflection System)** — оновлено в whitepaper: радник + лог рішень + миттєве враження + post-purchase.
- **Етап 7 (Push)** — нагадування про post-purchase перевірку.
- **Етап 9 (Автоматизація)** — авто-створення `ExpenseReflection`, авто post-purchase checks.

## 9. Відкриті питання (рішення на етапі реалізації)

1. `N` днів для post-purchase (whitepaper каже «кілька днів» — конкретизувати, напр. 3).
2. Радник: SSE-стрім чи звичайна відповідь (SSE дає консистентність із `ai`-коментарями, але складніше).
3. Вердикт: окреме tool-поле vs парсинг тексту (перевага — tool-поле).
4. Враження: фіксований enum (як вище) чи + вільний нотаток.
