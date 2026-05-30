# Expense Pet — Web Design Document

> **Статус:** pending approval
> **Платформа:** Web (Next.js 16, React 19, Tailwind v4) — `apps/web`
> **Документ для:** Claude Design (генерація UI з опису + Figma-handoff)
> **Дата:** 2026-05-23
> **Скоуп:** Stage 0–10 з whitepaper.md (повне продуктове бачення)
> **Роль платформи:** web companion для mobile-first продукту. Акцент — desktop-аналітика, магазин, налаштування. Responsive: працює і на mobile-web.

---

## 1. Огляд продукту

**Expense Pet** — гейміфікований трекер витрат з персональним AI-компаньйоном у вигляді стилізованого кота, який пам'ятає звички користувача через систему спостережень.

**Унікальна цінність web-версії:**
- Великий екран = глибока аналітика (Regret Heatmap, MoM-порівняння, line chart за рік)
- Magazin з power-user UX (drag-and-drop inventory, повний preview на петові)
- Зручне налаштування акаунту, профіля пета, експорт даних
- Persistent AI panel — кіт завжди видно, коментарі стрімінгом

**Кому призначений документ:**
- Дизайнер (генерує Figma-файл з компонентами та екранами)
- Frontend-розробник (приймає toкени, компоненти, специфікації)
- AI-tool Claude Design (генерує початкові скріни на основі цього специфікації)

---

## 2. Продуктові принципи (для дизайну)

| Принцип | Як проявляється в UI |
|---|---|
| **Живий діалог з петом** | AI-коментарі — стрімінг слово-за-словом, не «спінер 3 сек.». Перший токен видно ~300–500 мс. |
| **Ігровий, але не дитячий** | Геймфікація через типографіку, кольори, мікроанімацію — не через гучні фієрверки. Fintech-baseline. |
| **Пет «знає» тебе** | Persistent AI panel справа. Стан кота змінюється від поведінки. Спостереження показуються як list зі згасанням ваги. |
| **Mobile-first з web-adaptation** | Layout 3-колонковий на desktop, переходить у mobile-tab-bar нижче 768 px. Жодних web-only patterns, що ламаються на мобільному. |
| **Спостереження ніколи не зникають** | UI спостережень має visual cue для «згаслих» (low weight) і «пробуджених» (нещодавно реактивованих) — не просто список, а живий журнал. |

---

## 3. Brand & Visual Identity

### 3.1 Pet character

- **Базовий персонаж:** стилізований **кіт** (один основний character)
- **Стиль ілюстрації:** flat-vector з легким 2.5D об'ємом (тіні, gradient highlights). Не cartoon-Pixar, не pixel-art. Орієнтири: **Headspace mascot**, **Finch the bird**, **Linear illustrations**.
- **Особистість:** виражений силует, виразні очі, мінімум деталей в обличчі (легше анімувати)
- **6 outfit-варіантів:** Default, Casual, Formal, Sporty, Futuristic, Vintage (по Stage 5)
- **4 стани:** Happy / Neutral / Grumpy / Sleeping (різні pose+вираз обличчя, не тільки колір)
- **3 gender presentations:** male / female / neutral — кат однаковий, змінюється виключно accent/accessory (наприклад, бантик / краватка / без accent)

### 3.2 Style references

- Cash App + Revolut (fintech-baseline UI)
- Duolingo (gamification language, character interaction)
- Linear / Stripe Dashboard (sidebar nav, data density)
- Headspace (illustrated character, soft palette)

**Чого уникати:**
- Дитячі кольори (рожевий+жовтий, маркер-стиль)
- Тяжкий 3D-рендер (overkill для web)
- Casino-style gamification (мигаючі лічильники, гучний confetti)

---

## 4. Design Tokens

> Єдиний token system для web і mobile (платформи мають однаковий бренд). Tailwind v4 `@theme` + CSS variables для runtime switch light/dark.

### 4.1 Color (semantic, не raw hex)

| Token | Light | Dark | Призначення |
|---|---|---|---|
| `--color-bg` | `#FAFAF7` (warm off-white) | `#0E0E11` (deep slate) | Основний фон |
| `--color-surface` | `#FFFFFF` | `#17171C` | Карточки, modal |
| `--color-surface-elevated` | `#FFFFFF + shadow` | `#1F1F26` | Pet panel, popovers |
| `--color-text-primary` | `#0E0E11` | `#F5F5F2` | Основний текст |
| `--color-text-secondary` | `#5A5A66` | `#A8A8B3` | Допоміжний |
| `--color-text-muted` | `#9A9AA8` | `#6B6B78` | Меmta-data (дати, lables) |
| `--color-accent` | `#6B5BFF` (warm indigo) | `#8A7DFF` | Primary CTA, links, accent |
| `--color-accent-soft` | `#E8E5FF` | `#2A2640` | Backgrounds для tags, badges |
| `--color-success` | `#22C55E` | `#34D070` | Budget green, completed daily |
| `--color-warning` | `#F59E0B` | `#FBBF24` | Budget yellow (80-100%) |
| `--color-danger` | `#EF4444` | `#F87171` | Over-budget, errors |
| `--color-streak` | `#FF6B35` (warm orange) | `#FF8050` | Fire icon, streak number |
| `--color-pet-aura` | `radial gradient accent->transparent` | те ж | М'яке glow позаду пета |

**Rarity colors (для shop):**
- Common: `#94A3B8` (neutral gray)
- Rare: `#3B82F6` (blue)
- Epic: `#A855F7` (purple)
- Legendary: `#F59E0B` (gold) + animated shimmer

### 4.2 Typography

- **Font family:** `Inter` (UI) + `Manrope` (display/numerals). Cyrillic-ready. Fallback: system sans-serif.
- **Cyrillic note:** Inter має повну Cyrillic-підтримку. Перевірити, що weight-варіанти не «розпадаються» на українських літерах з diacritics (й, ї, є).

| Token | Size / Line / Weight | Призначення |
|---|---|---|
| `text-display-xl` | 48 / 56 / 700 | Hero numbers (баланс очок, місячна сума) |
| `text-display-lg` | 36 / 44 / 700 | H1 на сторінках |
| `text-display-md` | 28 / 36 / 600 | Section titles |
| `text-heading-lg` | 22 / 30 / 600 | Card titles |
| `text-heading-md` | 18 / 26 / 600 | Sub-headings |
| `text-body-lg` | 16 / 24 / 400 | Default body |
| `text-body-md` | 14 / 22 / 400 | Form labels, secondary body |
| `text-body-sm` | 13 / 20 / 400 | Metadata, helper text |
| `text-caption` | 11 / 16 / 500 (uppercase, +0.05em) | Labels, badges |
| `text-numeric` | використовує `Manrope`, `font-variant-numeric: tabular-nums` | Будь-які цифри в charts/lists |

**i18n preparation:** українська у середньому на ~15–20% довша за англійську. Reserve space:
- Кнопки: `min-width: max-content`, padding 16+ px
- Card titles: до 2 рядків default
- Не фіксована висота списочних item'ів
- Mock-тексти писати українською, але дизайн-токени universal

### 4.3 Spacing (8 px grid)

`space-1 = 4`, `space-2 = 8`, `space-3 = 12`, `space-4 = 16`, `space-5 = 20`, `space-6 = 24`, `space-8 = 32`, `space-10 = 40`, `space-12 = 48`, `space-16 = 64`, `space-20 = 80`

### 4.4 Radius

`radius-sm = 6` (small buttons, badges) · `radius-md = 12` (default card, inputs) · `radius-lg = 20` (large cards, modal) · `radius-xl = 28` (hero cards) · `radius-full = 9999` (pills, avatars)

### 4.5 Shadow (depth)

- `shadow-1`: `0 1px 2px rgba(0,0,0,.04)` — flat cards
- `shadow-2`: `0 4px 12px rgba(0,0,0,.06)` — elevated cards
- `shadow-3`: `0 12px 32px rgba(0,0,0,.10)` — popovers, modal
- `shadow-pet`: `0 8px 40px var(--color-accent / 24%)` — спеціальний glow під петом

### 4.6 Motion

- `duration-instant`: 80 ms (state changes, hover)
- `duration-fast`: 160 ms (default transitions)
- `duration-medium`: 280 ms (modal/drawer enter)
- `duration-slow`: 480 ms (pet state change)
- `easing-default`: `cubic-bezier(0.4, 0, 0.2, 1)`
- `easing-bounce`: `cubic-bezier(0.34, 1.56, 0.64, 1)` (milestone celebrations)

**Reduced motion:** усі анімації mapping → fade-only через `prefers-reduced-motion`.

---

## 5. Layout System

### 5.1 Breakpoints

| Breakpoint | Width | Layout режим |
|---|---|---|
| `mobile` | < 640 | Single column, bottom tab-bar, AI як drawer |
| `tablet` | 640–1024 | Single column + collapsible sidebar (icon-only) |
| `desktop` | 1024–1440 | 3-col: sidebar (240) + main + AI panel (340) |
| `wide` | ≥ 1440 | 3-col + збільшені padding/max-width 1280 для main |

### 5.2 Desktop 3-column layout (primary)

```
+----------+---------------------------------+-------------+
|          |                                 |             |
| Sidebar  |          Main content           |  AI Panel   |
|  240px   |          (flex, max 880)        |   340px     |
|          |                                 |             |
| - Logo   |  [Dashboard / Page content]     |  [Pet hero] |
| - Nav    |                                 |  [Comments] |
| - User   |                                 |  [Input]    |
|          |                                 |             |
+----------+---------------------------------+-------------+
```

- **Sidebar (240 px):** Logo (top), nav links, user menu (bottom)
- **Main (flex):** контент сторінки, max-width 880 px центрований
- **AI panel (340 px, sticky):** **persistent** — кіт завжди видно. Зверху hero з петом, посередині лента коментарів (newest first), внизу input для діалогу

### 5.3 AI panel — деталі

- **Hero (~280 px):** ілюстрація кота у поточному state + outfit. Під ним: ім'я кота + 1-line каpaкtertkar (наприклад «Саркастичний кіт»). Внизу — streak counter і balance очок.
- **Comments feed:** реверсний chronological список AI-коментарів за останні витрати. Кожен item:
  - Mini-thumbnail категорії
  - 1 рядок витрати (сума + категорія)
  - AI-коментар (1-2 рядки, truncate)
  - Час
- **Input field (bottom):** «Запитай у кота…» — кнопка ask. Multi-turn dialog (Stage 5+).
- **Observation cue:** якщо AI-коментар активував стару звичку, біля item з'являється badge «🔄 Стара звичка» (accent-soft background).

### 5.4 Mobile-web fallback (<640 px)

- Sidebar → bottom tab-bar (4 вкладки: Головна / Додати / Бюджет / AI)
- AI panel → full-screen drawer, відкривається з floating bubble (внизу-справа) або через таб «AI»
- Main без max-width, фіксована padding 16 px по бокам

---

## 6. Component Library

### 6.1 Атомарні компоненти

| Компонент | Варіанти | Стани | Деталі |
|---|---|---|---|
| **Button** | primary, secondary, ghost, danger, icon | default, hover, active, disabled, loading | Sizes: sm (32), md (40), lg (48). Loading = spinner + текст приховано. |
| **IconButton** | square, round | default/hover/active | Розміри 32/40/48 px. |
| **Input** | text, number, password, search | default, focus, error, disabled, with-icon | Leading/trailing icon, helper text, error message slot. |
| **Textarea** | default, large | default/focus/error | Auto-grow до max-rows. |
| **Select** | default, multi | default/open/disabled | Custom dropdown з search для довгих списків. |
| **Checkbox / Radio / Switch** | — | default/checked/disabled | Touch-friendly навіть на web (24x24 min). |
| **Badge** | neutral, success, warning, danger, accent, rarity-* | static | З опціональним dot-indicator. |
| **Tag (chip)** | filter, observation, category | active/inactive | Removable variant з × |
| **Avatar** | image, initials, pet | — | Розміри 24/32/40/56/80. Pet-variant — мініатюра кота поточного state. |
| **Tooltip** | — | hover/focus | Delay 400 ms. |
| **Popover** | — | open/closed | Floating-ui positioning. |
| **Modal** | sm, md, lg, fullscreen | open/closed | Backdrop blur, focus trap. |
| **Drawer** | left, right, bottom | open/closed | Right-drawer для AI на mobile-web. |
| **Toast / Snackbar** | info, success, warning, danger | enter/visible/leave | 4 sec auto-dismiss. |
| **Skeleton** | text, card, chart | — | shimmer animation. |

### 6.2 Domain-specific компоненти

| Компонент | Опис |
|---|---|
| **CategoryIcon** | Іконка для однієї з 7 категорій (food/transport/entertainment/shopping/utilities/health/other). 24/32/48 px. Filled + outline варіанти. |
| **CategoryPicker** | Grid 4×2 (7 icon + «more»). Активний state — фон accent-soft. |
| **AmountInput** | Велике поле з currency selector (UAH/USD/EUR), numeric keyboard. Live-форматування з тисячами (10 000). |
| **BudgetProgressBar** | Horizontal bar. 3 states: green (<80%), yellow (80-100%), red (>100%). Anim transition. Текст «X / Y UAH (Z%)». |
| **StreakCounter** | Іконка вогню + число. Sub-states: 0 (gray, dimmed flame), активний (orange), milestone-eve (pulsing). На 7/14/30 — додатковий glow. |
| **DailyTaskCard** | Type pill (LOG_EXPENSE/STAY_UNDER_X/CHECK_BUDGET) + опис + статус. Pending/completed/expired. |
| **AICommentBubble** | Bubble з текстом, тип-індикатор (typing/streaming/done). Стрімінг — slow reveal слово-за-словом. Має slot для observation-badge. |
| **PetAvatar** | Велика іллюстрація кота (state + outfit). Анімація breath-loop. State transitions з morph. |
| **ObservationTag** | Тег + опис + weight-індикатор (small dot, opacity = weight). Стан «сплячий» = grayed. |
| **StatCard** | Велика цифра + label + delta-indicator (↑/↓ vs прев. місяць). |
| **PieChart** | Кругова діаграма з 7 категоріями. Hover показує сум/процент. Легенда нижче або справа. |
| **LineChart** | MoM-trend. Точки за місяцями, smooth line, area fill з gradient. |
| **RegretHeatmap** | Grid категорія × місяць. Колір = частка regret (білий → темно-червоний). Hover показує абсолютні цифри. |
| **EmptyState** | Ілюстрація + заголовок + опис + CTA. Pet-variant — кіт у sleeping state з повідомленням. |
| **MilestoneCelebration** | Modal/sheet з confetti (subtle), кіт у Happy state, бонус-очки. 7/14/30 — різний intensity. |

### 6.3 Layout-блоки

- **AppShell** — sidebar + main + AI panel + responsive shifter
- **PageHeader** — title + breadcrumb + actions slot
- **ContentSection** — heading + optional description + children + optional footer
- **DataTable** — sortable header, sticky first col, pagination

---

## 7. Information Architecture / Routes

```
(auth)/
  ├── /login                      Login screen
  └── /register                   Registration screen
  └── /onboarding                 Post-register: вибір кота, бюджет, перша витрата

(app)/
  ├── /                           Dashboard
  ├── /expenses                   Expenses list
  ├── /expenses/new               Add expense
  ├── /expenses/[id]              Expense detail
  ├── /budget                     Current budget + history
  ├── /budget/[month]             Past month detail
  ├── /analytics                  Full analytics (pie/line/heatmap/MoM)
  ├── /analytics/export           CSV export config
  ├── /reflections                Reflection inbox (post-purchase pending)
  ├── /shop                       Магазин (Stage 5)
  ├── /shop/[itemId]              Item detail з preview на петові
  ├── /inventory                  Inventory (drag-and-drop equip)
  ├── /agent                      Pet customization (ім'я, гендер, аутфіт, characteristics)
  ├── /agent/observations         Список спостережень з вагою
  ├── /profile                    Account settings
  └── /profile/security           Password change, sessions
```

---

## 8. Screen Specifications

### 8.1 Login / Register

**Login** (`/login`):
- Центрований 480 px max card
- Logo + product name зверху
- Email + password fields
- «Запам'ятати мене» checkbox
- Primary button «Увійти»
- Link «Немає акаунту? Зареєструватися»
- Error inline під полем + toast при network error

**Register** (`/register`):
- Email + password + confirm password
- Validation realtime (Zod schemas з `@expense-pet/shared`)
- Password strength meter (4 levels)
- Terms checkbox обов'язковий
- Після registration → redirect на `/onboarding`

### 8.2 Onboarding (`/onboarding`)

**4-step flow** з progress indicator зверху.

**Step 1 — Welcome:**
- Hero: кіт у Default outfit, Happy state, велика розмір (~320 px)
- Заголовок: «Привіт! Я твій кіт-фінансист.»
- 2-3 рядки про цінність продукту
- CTA «Почати»

**Step 2 — Pet customization:**
- Великий preview кота посередині
- Tabs зверху: Ім'я / Характер / Гендер / Аутфіт
  - Ім'я: input field (default «Кіт»)
  - Характер: 4 опції (Саркастичний / Дружній / Суворий / Нейтральний) — radio-cards з прикладом коментаря для кожного
  - Гендер: 3 опції — radio-cards
  - Аутфіт: 6 опцій grid — клік на варіант оновлює preview
- CTA «Далі»

**Step 3 — Budget setup:**
- Currency selector (UAH/USD/EUR) — велика pill-група
- AmountInput (велике field з numeric keyboard) для місячного ліміту
- Suggestion-chips нижче: 5K / 10K / 15K / 20K (для UAH)
- CTA «Далі»

**Step 4 — First expense (опц):**
- Mini-форма: сума + категорія
- Тільки 1 категорія + сума, без description
- CTA «Зберегти» → анімація + перший AI-коментар стрімінгом → автоматичний redirect на `/` після 3 sec
- Skip-link «Зроблю пізніше»

**Empty state під час onboarding:**
- На step 2-3: кіт реагує (state змінюється від вибору)
- На step 4: після збереження пет переходить з Neutral у Happy з bounce-easing

### 8.3 Dashboard (`/`)

**Sections (зверху вниз):**

1. **Greeting bar:** «Привіт, [name]! 👋» + поточна дата + streak counter справа.
2. **Budget progress card (large):**
   - BudgetProgressBar
   - Великі цифри: витрачено / ліміт / залишок (через `text-display-md`)
   - Subtitle: «X днів до кінця місяця»
3. **Stats row (3 cards):**
   - Очки (баланс) — з delta vs минулий місяць
   - Активних днів цього місяця — з HonestyMultiplier preview
   - Дейлік сьогодні — DailyTaskCard inline
4. **Last expenses (5):**
   - Section title + «Усі →» link
   - Items: CategoryIcon + сума + опис + short AI-коментар (1 рядок) + час
5. **Pet observations preview:**
   - 3-5 топ active observations (вага > 0.5)
   - Link «Усі спостереження →»

**AI panel (sticky right) — завжди видна:**
- Hero pet
- Latest 8 AI коментарів
- Input «Запитай у кота…»

### 8.4 Expenses list (`/expenses`)

- **Header:** «Витрати» + кнопка «+ Додати»
- **Filters bar:** month-picker (default current) + category-pills (multi-select) + search input
- **List grouped by day:**
  - Day-header: «Сьогодні» / «Вчора» / «12 травня, понеділок» + sum за день
  - Items: CategoryIcon + сума + опис + AI-коментар (truncate 1 рядок) + час
  - Click → `/expenses/[id]`
  - Hover-actions: edit, delete (icon-buttons справа)
- **Empty state** для першого open: «Поки що порожньо. Додай першу витрату ✨»
- **Pagination / infinite scroll** для довгих місяців

### 8.5 Add expense (`/expenses/new`)

**Layout (mid-modal або сторінка):**
1. **AmountInput** велике поле — фокус автоматично
2. **CategoryPicker** grid 4×2
3. **Description** (textarea, optional)
4. **Date picker** (default сьогодні, calendar-popover)
5. CTA «Додати»

**Великі витрати (>15% бюджету):**
- Замість прямого збереження — **stop-screen modal:**
  - Кіт у Grumpy state
  - Велика цифра «X% твого бюджету»
  - Питання: «Це Y грн з місячного ліміту. Заплановано?»
  - 2 кнопки: «Все одно додати» (secondary) / «Відкласти на 24h» (primary)
- При «Відкласти»: створює draft, через 24h push-нагадування

**Після збереження:**
- Анімація flying-money від форми до budget bar
- Redirect на dashboard з фокусом на пет-панелі
- AI-коментар стрімінгом (слово-за-словом) в AI panel
- Pet state може змінитись

### 8.6 Expense detail (`/expenses/[id]`)

- Hero: велика сума + currency
- CategoryIcon + назва категорії
- Description
- Дата + час створення
- **AI-коментар повний** (не truncated)
- **Observations triggered by this expense** — список observations, які активувались (з badge «🔄 Активовано»)
- **Reflection block:**
  - Якщо post-purchase check ще не пройдений: «Як ти оцінюєш зараз?» + 3 emoji-кнопки
  - Якщо вже відповів: показати відповідь + дата
- Actions: edit, delete (destructive confirm)

### 8.7 Budget (`/budget`)

- **Current month card (велика):**
  - Заголовок: «Травень 2026»
  - BudgetProgressBar
  - Цифри: витрачено / ліміт / залишок / % виконання
  - Кнопка «Змінити ліміт» → modal з input
- **End-of-month projection** (якщо <80% дні минули): «При поточному темпі — Z грн до кінця місяця»
- **History list:**
  - Past months grouped by year
  - Кожен row: місяць, витрачено, ліміт, multiplier-multiplier, зароблені очки
  - Click → `/budget/[month]` (detail)
- **Set next month's budget** — окрема картка

### 8.8 Budget detail (`/budget/[month]`)

- Header з navigation prev/next month
- Summary card (як на current)
- **Multiplier breakdown:**
  - SpendMultiplier: X.X (витрачено N% бюджету)
  - HonestyMultiplier: X.X (активних днів M%)
  - Підсумок: Monthly Points = Z
- **Category breakdown** (pie chart inline)
- **Best & worst days** — 3 топ-витратних і 3 найекономніших днів
- **Reflections summary:** скільки 😊 / 😐 / 😞 за місяць

### 8.9 Analytics (`/analytics`) — **web-only deep dive**

**Tabs:** Огляд / Категорії / Часові тренди / Regret / Експорт

**Огляд:**
- 4 stat cards зверху: total spent / avg per day / top category / regret rate
- PieChart за поточний місяць
- LineChart MoM за 6 місяців

**Категорії:**
- Велика PieChart з drill-down (клік на сегмент → деталі)
- Stacked bar за 12 місяців по категоріях
- Top-3 expenses в кожній категорії

**Часові тренди:**
- LineChart за рік
- Day-of-week heatmap (коли витрачаєш більше)
- Hour-of-day chart (Stage 9+)

**Regret:**
- **Regret Heatmap** велика: grid категорія × місяць
- Колір = частка regret (😞 / total)
- Hover → tooltip з deepdive: «Травень × Шопінг: 3 з 5 — пожалкував»
- Інсайт-block: «Ти найчастіше шкодуєш про витрати на шопінг»

**Експорт:**
- Period selector (current / 3m / 6m / 1y / all)
- Columns checkboxes (default — all)
- Format: CSV
- Кнопка «Завантажити»

### 8.10 Reflection inbox (`/reflections`)

- Список **pending** post-purchase checks (витрати останніх 3-7 днів, на які не відповів)
- Кожен item: expense card + 3 emoji-buttons inline (😊/😐/😞)
- Після кліку — animated removal + AI-реакція в panel
- Filter: pending / answered

### 8.11 Shop (`/shop`) — Stage 5

**Layout:**
- Header: «Магазин» + balance очок справа
- Filter bar: тип (всі/скін/фон/звук) + rarity (всі/common/rare/epic/legendary)
- Grid of items (4 cols на desktop, 2 на tablet):
  - Card: preview зображення + назва + rarity-badge + ціна
  - Hover: показує мініатюру preview кота в цьому скіні
  - «Куплено» state — checkmark + disabled
- Click → `/shop/[itemId]`

**Item detail (`/shop/[itemId]`):**
- Large preview кота в цьому предметі (drag для rotate 360° — Stage 5+)
- Description, rarity, ціна
- CTA «Купити» / «Вдягти» / «Куплено»
- «Не вистачає очок» state — disabled + link «Як заробити»

### 8.12 Inventory (`/inventory`)

- Tabs: Скіни / Фони / Звуки
- Grid of owned items
- Drag-and-drop для встановлення (drop у slot під петом)
- Slot-area зверху показує поточний equipped
- «Нічого ще не куплено» empty state з link до Shop

### 8.13 Agent / Pet profile (`/agent`)

- Section 1: **Ідентичність кота**
  - PetAvatar великий
  - Ім'я (editable inline)
  - Характер (4 опції)
  - Гендер (3 опції)
  - Outfit (поточний equipped + link до Inventory)
- Section 2: **Спостереження** (link до `/agent/observations`)
- Section 3: **Reset memory** — destructive action (warning, потребує confirmation з типом «УВАГА, я хочу скинути»)

### 8.14 Observations (`/agent/observations`)

- **Search/filter:** tag input + state filter (всі / активні / сплячі / нещодавно прокинулись)
- **List of observations:**
  - Tag (chip)
  - Опис
  - Weight indicator (progress dot 0-1)
  - Last triggered date
  - Optional «Reactivated recently» badge
- Empty state: «Кіт ще не знає твоїх звичок. Логуй витрати!»

### 8.15 Profile (`/profile`)

- Email
- Display name
- Currency (default)
- Reflection threshold (% бюджету для «велика витрата»)
- Language (UI): uk / en (Stage i18n)
- Theme: light / dark / system
- **Notifications** (web — email only): daily reminder, milestone, post-purchase
- Section «Безпека» → `/profile/security`
- Sign out (destructive)

---

## 9. Глибокі UX-патерни

### 9.1 AI streaming

**Поведінка:**
1. Користувач зберігає витрату.
2. У AI panel (правий) з'являється новий item з typing-indicator (3 крапки animated)
3. Через ~300-500 мс перші слова з'являються тоном-за-токеном
4. SSE з backend (`/ai/comments/stream`) — кожен chunk додається до bubble з opacity-fade-in
5. Pet avatar може trigger state change посередині стріму (наприклад, з Happy в Grumpy)
6. Після завершення — додається timestamp і observation-badge якщо relevant

**Edge cases:**
- Network drop → reconnect з останнього offset, тост «з'єднання втрачено, відновлюю»
- Дуже довгий коментар (>200 знаків) → truncate з «Показати повністю» (open в detail)
- AI «думає» >5 sec → label змінюється з typing на «Думає...»

### 9.2 Pet state transitions

**Стани:**
| State | Trigger | Visual |
|---|---|---|
| **Happy** | Streak активний + budget < 80% | Очі-«^», позитивна поза |
| **Neutral** | Default стан, нічого критичного | Спокій |
| **Grumpy** | Streak зламаний АБО budget > 100% | Закочені очі, нахмурений |
| **Sleeping** | Не заходив >3 днів | Закриті очі, посуньна голова, «Z» |

**Transition:** 480 ms morph через intermediate frame. Не frame-by-frame animation — це vector morph з easing.

**Idle loop:** дихання (~6 sec cycle), легке погойдування хвоста (rare, every ~12 sec).

### 9.3 Gamification celebrations

**Milestone стрік 7 / 14 / 30 днів:**
- Modal sheet (НЕ blocking fullscreen!) з overlay
- Confetti — **soft**, малі частки, 1.5 sec
- Кіт у special pose (jumping для 30)
- Цифра «X days» з bounce-in
- Bonus очки animation: «+500 очок» counter
- Сначала тиша, потім musical chime (опціонально, mute-able)
- CTA «Продовжуй у тому ж дусі»

**End-of-month points:**
- На 1-е число місяця при першому open — full-screen takeover
- Breakdown: minute-by-minute reveal
  1. «Травень закінчився» (1 sec)
  2. «Ти витратив X / Y» (BudgetProgressBar анімує)
  3. «SpendMultiplier: 1.2×» (числа bounce-in)
  4. «HonestyMultiplier: 1.0×»
  5. «Зароблено очок: 12 000» (large bounce + glow)
  6. CTA «Зайти в магазин» / «Закрити»

### 9.4 Reflection system

**Pre-purchase stop-screen** (див. 8.5)

**Post-purchase check:**
- Push нагадування через N днів (web — email або desktop notification)
- В `/reflections` inbox accumulates
- Quick-action: 3 emoji button — клік відразу зберігає
- Після відповіді — pet реагує коментарем в AI panel
- Якщо відповідь 😞 → можливе додаткове observation «жалкує про X»

### 9.5 Observation lifecycle visualization

- Active (weight > 0.5): full opacity, accent dot
- Fading (0.2-0.5): 60% opacity
- Sleeping (<0.2): 30% opacity, gray dot
- **Reactivation moment:** коли observation спрацював — animation glow-pulse 1 sec + badge «🔄»

### 9.6 Empty states

| Екран | Empty illustration | Текст |
|---|---|---|
| `/expenses` | Кіт спить + порожня миска | «Поки що порожньо. Додай першу витрату ✨» |
| `/observations` | Кіт з лупою | «Ще не знаю твоїх звичок. Логуй частіше!» |
| `/inventory` | Порожня коробка | «У тебе ще немає предметів. Іди в магазин» |
| `/reflections` | Кіт у нейтральному стані | «Усі рефлексії закриті. Прекрасно!» |
| `/analytics` (нет даних) | Кіт дивиться у відсутній графік | «Потрібно більше витрат для аналітики» |

---

## 10. Accessibility

- **Контраст:** мінімум WCAG AA (4.5:1 для тексту, 3:1 для UI). Перевірити accent проти light і dark backgrounds.
- **Focus state:** обов'язково для всіх interactive — 2 px ring у `--color-accent`, offset 2 px.
- **Keyboard navigation:** Tab-order логічний, `Esc` закриває modal, `Cmd+K` — quick-add (Stage 1+).
- **Screen reader:** ARIA-labels для всіх icon-only кнопок, `aria-live="polite"` для AI streaming chunks, `aria-busy` під час streaming.
- **Reduced motion:** усі motion → fade-only через `prefers-reduced-motion`. Pet state change без morph.
- **Color-blind:** budget states не тільки кольором — також icon (check/warning/cross). Regret heatmap — pattern overlay як альтернатива.
- **Pet alt-text:** для screen-reader: «Кіт у стані Happy у Casual аутфіті».

---

## 11. Responsiveness rules

| Element | Mobile | Tablet | Desktop |
|---|---|---|---|
| Navigation | Bottom tab-bar (4) | Icon sidebar (collapsed) | Full sidebar (240 px) |
| AI panel | Drawer (з floating bubble) | Drawer | Persistent right (340 px) |
| Dashboard cards | Stacked 1-col | 2-col grid | 3-col stats row |
| Analytics charts | Vertical scroll, повна ширина | Same | Multi-pane dashboard |
| Modal | Bottom sheet | Centered (560 max) | Centered (560-720) |

---

## 12. Future roadmap deferral

| Feature | Stage | UX-notes |
|---|---|---|
| Push (web) | 7 | Service-worker notifications, opt-in via banner |
| Live pet reactions | 10 | WebSocket для realtime cross-device sync |
| Shared goals (partner) | 10 | Окремий розділ `/shared`, invite-link flow |
| Multidevice sync indicator | 10 | Icon в header + last-sync timestamp |

---

## 13. Deliverables для дизайнера

**Phase 1 — Foundations:**
- Figma file з tokens (color, typography, spacing, radius, shadow, motion variables)
- Base components (Section 6.1) у Figma з auto-layout
- Light + Dark theme variants

**Phase 2 — Domain components:**
- Pet character: 4 states × 6 outfits × 3 genders = master component з variants
- Domain components (Section 6.2) у Figma

**Phase 3 — Screens:**
- 15 екранів (Section 8) у двох темах
- 4-step onboarding як окремий flow
- Stop-screen, milestone celebrations як окремі специfікаційні фрейми

**Phase 4 — Prototypes:**
- Інтерактивний prototype: login → onboarding → first expense → AI streaming → dashboard
- Showcase pet state transition (Happy → Grumpy)

---

## 14. Open questions для дизайнера

1. **Pet illustration vendor** — внутрішня команда чи зовнішній illustrator? (впливає на кількість outfits/states на старті)
2. **Іконки категорій** — кастомний set чи Lucide/Phosphor? (рекомендую custom для бренду, але Lucide на старті ок)
3. **Charting library** — Recharts vs Visx vs Tremor? Дизайн має відображати реалії бібліотеки (styled через токени, але обмеження бібліотеки впливають на macro-форму).
4. **Motion details для milestone confetti** — особисто від дизайнера vs Lottie-asset.

---

## 15. Acceptance criteria для документа

- [ ] 15 web-екранів специфіковано з layout, content, states, edge-cases
- [ ] Усі design tokens мають семантичну назву + light/dark значення
- [ ] Компонентна бібліотека містить ≥40 компонентів (атомарних + domain)
- [ ] UX-патерни (AI streaming, pet states, gamification, reflection, observations) описано покроково
- [ ] Accessibility-вимоги вказані для кожного класу інтеракцій
- [ ] Responsiveness rules покривають mobile-web → wide
- [ ] Open questions явно перераховані

---

## Changelog

- **2026-05-23** — Initial draft. Скоуп Maximum (Stage 0-10). Pet: кіт. Mova UI: укр з i18n-prep. Theme: light + dark.
