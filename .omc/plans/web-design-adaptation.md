# Web Design Adaptation Plan — refs/claude design/ → apps/web

> **Статус:** pending approval (consensus reached — Architect APPROVE, Critic APPROVE 24/24, iter 2)
> **Платформа:** Next.js 16 App Router · React 19 · TypeScript · Tailwind v4 · TanStack Query
> **Вхід:** `refs/claude design/` (vanilla React + custom CSS prototype з Claude Design)
> **Вихід:** Архітектурно-правильна адаптація під `apps/web` (атомарні компоненти, перевикористання, чистота)
> **Дата:** 2026-05-24 (iter 2 після Architect + Critic review)

---

## 0. Контекст

### 0.1 Що в `refs/claude design/`

| Файл | Зміст | Дія |
|---|---|---|
| `index.html` | HTML shell зі script-теги (globals via `window`) | Drop — Next.js дає shell |
| `app.jsx` | Routing через `useState(page)`, NAV_ITEMS, Sidebar, mounting screens | Розкласти на AppShell + Sidebar + nav config |
| `screens.jsx` (1086 рядків) | **Бог-файл**: Dashboard, ExpensesList, BudgetScreen, AnalyticsScreen, ShopScreen, InventoryScreen, AgentScreen, ObservationsScreen, ReflectionsScreen, AddExpenseScreen, ProfileScreen, StopScreenModal + shared widgets (BudgetBar, StatCard, DonutChart, LineChart, ActivityHeatmap) | **Розбити на feature-folders + shared/ui widgets** |
| `ai-panel.jsx` | Persistent AI panel: StreamingText, TypingIndicator, AIPanel composition | Розкласти на `features/ai/components/*` |
| `pet.jsx` (~233 рядки) | SVG-кіт: state×outfit, params via CSS vars | Розкласти на `features/agent/components/pet/*` |
| `tweaks-panel.jsx` | Live-tweaks shell (prototype-only host protocol) | **Drop** — це інструмент Claude Design, не для продакшну |
| `data.jsx` | Mock EXPENSES, OBSERVATIONS, SHOP_ITEMS, RARITY_*, fmtUAH | Drop — заміна TanStack Query + backend; `fmtUAH` → `shared/format/currency.ts`; fixtures → лише в `__tests__/` |
| `icons.jsx` | 26+ SVG-icons + CATS map + CategoryIcon | Барель-файл `shared/ui/icons.tsx` з named exports + `shared/ui/category-icon.tsx` (без 26 окремих файлів — tree-shakeable з barrel) |
| `styles.css` (657 рядків) | Повний дизайн-токен-сетап + ~600 рядків component classes | **Tokens перенести в Tailwind v4 `@theme`**; component-classes — drop (замінити Tailwind utility + shared/ui) |

### 0.2 Поточний `apps/web/src` (verified 2026-05-24)

```
apps/web/
├── package.json              dependencies: clsx ✓, lucide-react ✓, react-hook-form ✓, @hookform/resolvers ✓,
│                             @tanstack/react-query ✓, @expense-pet/shared ✓, zod ✓, next ✓.
│                             MISSING (треба додати): tailwind-merge, next-themes.
├── biome.json                root-level config. MISSING: noRestrictedImports rule
│                             (треба додати у Foundation phase).
└── src/
    ├── app/
    │   ├── (app)/            layout.tsx, page.tsx, agent/, ai/, budgets/, categories/, expenses/, profile/
    │   │                     Усі сторінки існують з minimal-content TQ-driven `page.tsx`.
    │   │                     ❌ ВІДСУТНІ error.tsx / loading.tsx / not-found.tsx у всіх routes.
    │   ├── (auth)/           login/, register/
    │   ├── layout.tsx        root layout (без ThemeProvider — додаємо)
    │   └── globals.css       мінімальний @theme (5 кольорів). Розширюємо.
    ├── features/
    │   ├── agent/            api.ts (1 file)   — components/, hooks/ ВІДСУТНІ
    │   ├── ai/               api.ts            — components/, hooks/ ВІДСУТНІ
    │   ├── auth/             api.ts
    │   ├── budgets/          api.ts
    │   ├── categories/       api.ts
    │   ├── expenses/         api.ts
    │   └── user/             api.ts
    └── shared/
        ├── api/              api-error, query-client, http-client, use-sse
        ├── auth/             auth-provider
        └── ui/               button, card, input, select, progress-bar, empty-state, dialog,
                              page-header, form-field, spinner, index.ts (10 файлів)
```

**Що існує:** TanStack Query, SSE-hook, базові UI-примітиви, auth, http-client, всі feature `api.ts`.
**Що ВІДСУТНЄ:** дизайн-токени expanded, `tailwind-merge`+`next-themes`, Sidebar, AppShell, AI Panel, Pet, charts, gamification widgets, observations UI, shop, reflections, аналітика, error/loading/not-found boundaries, Biome no-deep-import rule, Storybook.

---

## 1. RALPLAN-DR Summary

### 1.1 Principles (5)

| # | Принцип | Чому |
|---|---|---|
| **P1** | **Feature-folders, не file-type folders** | CLAUDE.md явно вимагає feature-based організацію. Знижує coupling між feature'ами, дозволяє вилучати feature цілком. |
| **P2** | **Atomic primitives в `shared/ui`** — button/card/badge/icon/skeleton — **без знання бізнес-домену** (компонент не знає що таке «expense», «бюджет», «streak» — лише abstract props). | Без атомів feature-компоненти дублюють стилі. Атом має знати тільки про візуальну варіацію. **Domain-named атоми (BudgetBar, StreakCounter) переіменовуємо в neutral primitives (ThresholdBar, FlameCounter, WeightedDots) АБО розміщуємо в feature-folder.** |
| **P3** | **Server state через TanStack Query, UI state локально** — жодного `useState` для server data; жодного TQ для UI-toggle. **Cross-component UI state** (sidebar collapsed, AI panel visible) → невелика Zustand-store з `persist` (localStorage). | Уникнути dual-source-of-truth. Refs тримає все в одному `useState` — prototype-pattern, в продакшні породжує stale-data bugs. |
| **P4** | **Design tokens — єдине джерело правди** в `globals.css` + Tailwind `@theme`. Inline hex заборонено крім чартів-data-кольорів (категорії, rarity). | Без цього light/dark і rebrand стають hellscape. Refs це робить правильно — переносимо як є. |
| **P5** | **Strict TypeScript**: всі props типізовані, exported. No `any`. Дискриминовані union'и для AI-стрімінг подій. Усі `cn()`-композиції через `clsx`+`tailwind-merge`. | Refs — JSX без types. Адаптація має додати типи **під час** перенесення, не «потім». |

### 1.2 Decision Drivers (top 3)

| # | Driver | Як впливає |
|---|---|---|
| **D1** | **Архітектурна чистота** (явна вимога користувача) | Заборонено god-components, feature-based, atomic-shared/ui без domain-leak, чіткі шари. Опція «копія refs 1:1» — invalidated. |
| **D2** | **Перевикористання** (явна вимога) | Кожен widget що з'являється >1 раз → у `shared/ui` (якщо domain-neutral) або у feature `index.ts` barrel для cross-feature reuse. Refs має дублікати — лишити, але через правильні шари. |
| **D3** | **Incremental delivery / reviewability** | Гранична одиниця — feature-сторінка з user-visible value. Foundation (Phase 1) — перший PR з повним shell (login + theme toggle працює end-to-end). Жодного multi-feature PR. |

### 1.3 Viable Options (≥2)

#### Option A — **Big-bang rewrite (один PR)**

**Підхід:** одночасно: design-tokens, all shared/ui, AppShell, AI panel, Pet, всі сторінки.

- **Pros:** дизайн консистентний при merge; немає transitional ugly state; **у малому codebase (поточний globals.css 25 рядків, 10 shared/ui файлів) less files-to-rewrite ніж здається** — Architect steelman point.
- **Cons:** ⚠️ Один PR на 50+ файлів — нерев'юебельний; ⚠️ якщо щось ламається — hard rollback; ⚠️ блокує merge на тижні; ⚠️ паралельна робота неможлива.
- **Invalidation:** суперечить **D3** (reviewability). Контр-аргумент Architect (малий codebase) валідний для file-count, але **review-cognitive-load** все одно нагору 30+ файлів — не reviewable solo-developer-ом.

#### Option B — **Layered phased (recommended)**

**Підхід:** жорстка послідовність по фазах, кожна — окремий PR з verified increment + user-visible value.

- **Phase 1 — Foundation (merged P1+P2 з iter-1):** design tokens (globals.css + Tailwind `@theme`), `shared/ui` atomic upgrade (Button/Card/Input/Badge/ThresholdBar primitive), `shared/ui/icons.tsx` barrel + `category-icon.tsx`, format utils, AppShell, Sidebar з nav-config, AI panel slot (порожній), ThemeProvider, light/dark toggle, Zustand UI store, Biome no-deep-import rule, charts-library spike. **Acceptance: end-to-end shell з login + dashboard placeholder + theme toggle працює.**
- **Phase 2 — Pet + AI Panel domain.** PetCat SVG decomposed, AIPanel з StreamingText/TypingIndicator/CommentFeed, mock comments demo, AI streaming SSE-event-schema typed.
- **Phase 3 — Dashboard** (адаптує `/`).
- **Phase 4 — Expenses** (list + new + detail + stop-screen).
- **Phase 5 — Budgets** (list + detail).
- **Phase 6 — Analytics** (з RegretHeatmap feature-internal).
- **Phase 7 — Agent + Observations.**
- **Phase 8 — Reflections.**
- **Phase 9 — Shop + Inventory** (Stage 5 placeholder з mock fetcher).
- **Phase 10 — Profile + Cleanup** (з'єднано: profile-page + dead-code removal + bundle audit).

**Pros:** ✅ кожний PR ~5-15 файлів — reviewable; ✅ Phase 1 видає **user-visible result** (працюючий shell), не лише build-artifact; ✅ verified increments — `typecheck && lint && build && test` після кожного; ✅ паралелізація після Phase 1.
**Cons:** проміжний стан «foundation готова, частина сторінок ще стара» — 1-2 тижні. Стара і нова сторінка можуть візуально незбігатись.
**Mitigation:** §2.7 nav-config flag-gating з типизованим контрактом.

#### Option C — **Parallel feature branches з shared foundation merge-first**

**Підхід:** Phase 1 merge-first; решта — паралельні гілки кожна за свою feature-сторінку.

- **Pros:** найшвидше, якщо є команда; foundation все одно merge-first.
- **Cons:** ⚠️ якщо тільки одна людина (current setup) — не приносить швидкості, лише conflict-ризик; ⚠️ потребує stricter ownership; ⚠️ ризик стилістичних divergences між feature-гілками.
- **Invalidation:** для solo-developer setup (поточний) — Option B вже паралелізується (різні дні=різні фази). Option C виправдане лише при ≥2 фронт-разрах.

### 1.4 Обрана опція

**Option B — Layered phased (10 phases після merge P1+P2).** Architect synthesis applied: Phase 1 тепер produces user-visible result (не build-artifact). Win-criteria: ≥3 з 3 drivers.

---

## 2. Архітектурні рішення (як саме адаптуємо)

### 2.1 Mapping: refs → apps/web

#### 2.1.1 `styles.css` → tokens

| Refs | Куди в apps/web |
|---|---|
| `:root { --color-* }` (Light) | `src/app/globals.css` `:root` + Tailwind `@theme` |
| `[data-theme="dark"] { ... }` | `globals.css` `[data-theme="dark"]` |
| `--radius-*`, `--shadow-*`, `--font-*`, type-scale | Tailwind `@theme` як `--radius-*`, `--shadow-*`, `--font-*`, `--text-*` |
| `--rarity-{common,rare,epic,legendary}` | Tailwind `@theme` |
| `.card`, `.btn`, `.input`, `.progress`, `.badge`, `.nav-*` | **Drop CSS-classes**. Заміна — typed React-компоненти в `shared/ui/*` що використовують Tailwind utilities + `cn()`. Виключення: utility-класи з smell-of-spam в JSX (наприклад `.t-num` tabular-numerals) — лишити як named utility в `globals.css` `@utility`. |
| Keyframes (`@keyframes breath`, `@keyframes fadeWord`, `@keyframes pulse-once`) | `globals.css` `@layer utilities` + Tailwind `@theme` `--animate-*` |

#### 2.1.2 `icons.jsx` → `shared/ui/icons.tsx` + `shared/ui/category-icon.tsx`

**Single barrel file, не 26 окремих файлів** (Architect over-engineering callout):

```ts
// shared/ui/icons.tsx
import type { SVGProps } from 'react';

type IconProps = SVGProps<SVGSVGElement> & { size?: number; stroke?: number };

const Icon = ({ d, size = 18, stroke = 2, ...rest }: IconProps & { d: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" aria-hidden {...rest}>
    <path d={d} />
  </svg>
);

export const IconHome   = (p: IconProps) => <Icon {...p} d="M3 11.5L12 4l9 7.5V20a1 1 0 01-1 1h-5v-7h-6v7H4a1 1 0 01-1-1v-8.5z" />;
export const IconList   = (p: IconProps) => <Icon {...p} d="..." />;
// ...26 icons
```

Tree-shakeable з ESM, single-file maintenance. CategoryIcon — окремий файл бо має різну поведінку (chip background, не stroke-icon).

`category-config.ts` **розташовується в `shared/category/`, не в `shared/ui/`** (Architect iter-2 callout: `Category` — domain-термін з `@expense-pet/shared`, тому метадата не належить до domain-neutral `shared/ui/`):

```ts
// shared/category/category-config.ts
import type { Category } from '@expense-pet/shared';

export type CategoryMeta = {
  label: string; bgVar: string; fgVar: string; emoji: string; path: string;
};

export const CATEGORY_META: Record<Category, CategoryMeta> = {
  food: { label: 'Їжа', bgVar: 'var(--color-cat-food-bg)', fgVar: 'var(--color-cat-food-fg)', emoji: '🍔', path: 'M12 3...' },
  // ...7 categories
};
```

`shared/ui/category-icon.tsx` імпортує `CATEGORY_META` з `shared/category/category-config.ts`. CategoryIcon сама — domain-neutral wrapper (приймає `cat: Category` prop, без знання, які саме категорії існують).

Метадата використовується ще і в filter-pills, expense-list-item, analytics — не лише в CategoryIcon.

#### 2.1.3 `pet.jsx` → `features/agent/components/pet/`

```
features/agent/components/pet/
├── pet-cat.tsx               # main composition <PetCat state outfit gender size />
├── pet-face.tsx              # internal: рендерить очі+рот за state
├── pet-outfit.tsx            # internal: рендерить outfit-overlay за outfit
├── pet-gender-accent.tsx     # internal: bow / tie / neutral
├── pet.types.ts              # PetState, PetOutfit, PetGender, PetSize (string union exhaustive)
└── index.ts                  # barrel
```

**Lookup-map structure** (Critic under-spec callout):
- `PetState = 'happy' | 'neutral' | 'grumpy' | 'sleeping'` (exhaustive switch via TS)
- Lookup: `FACE_BY_STATE: Record<PetState, ReactNode>` в `pet-face.tsx`
- `OUTFIT_BY_KEY: Record<PetOutfit, ReactNode>` в `pet-outfit.tsx`
- `GENDER_ACCENT_BY_KEY: Record<PetGender, ReactNode>` в `pet-gender-accent.tsx`
- PetCat — `<svg>` shell з трьома overlays (face/outfit/gender-accent), без if-chains.

**Cross-feature note:** PetCat імпортується з `features/ai/components/ai-panel-header.tsx` — це **документована винятка з §2.2** (AI panel компонує pet, але pet не може жити в shared/ui бо знає про state+outfit семантику характеру). Import через `features/agent/index.ts` barrel.

#### 2.1.4 `ai-panel.jsx` → `features/ai/components/`

```
features/ai/components/
├── ai-panel.tsx              # composition; props: petState, comments, onAsk, askInput
├── ai-panel-header.tsx       # PetCat (cross-feature через barrel) + ім'я + streak + points
├── streaming-text.tsx        # word-by-word reveal, PURE — приймає (text, speed, onDone)
├── typing-indicator.tsx
├── ai-comment-feed.tsx       # scrollable list (NO virtualization until measured — Architect flag)
├── ai-comment-item.tsx       # ❗ містить ai-comment-bubble inline (це не shared widget — лише AI/expense detail use)
├── ai-comment-input.tsx
├── ai-collapse-button.tsx
└── ai.types.ts               # AIComment, AIStreamEvent (типізована discriminated union)
```

**AI SSE event-schema (Architect P5 callout, тепер specified):**

```ts
// features/ai/ai.types.ts
export type AIStreamEvent =
  | { type: 'start';  commentId: string; expenseId: string }
  | { type: 'token';  commentId: string; text: string }
  | { type: 'observation'; commentId: string; observationTag: string; observationDesc: string }
  | { type: 'end';    commentId: string }
  | { type: 'error';  commentId: string; message: string };

export type AIComment = {
  id: string; expenseId: string; text: string;
  observations: { tag: string; desc: string }[];  // appended via 'observation' events
  createdAt: string;
  status: 'streaming' | 'done' | 'error';
};
```

**Consumer-контракт reducer'а (Architect iter-2 callout):**
- `start` — створює новий AIComment з порожнім `text` і `observations: []`, статус `streaming`
- `token` — **аппендить** `event.text` до `comment.text` (не replace; backend гарантує no-overlap; reducer виключно concat)
- `observation` — **додає** `{ tag, desc }` в `comment.observations` (не mutates text). Renders як observation-badge біля comment в UI (§2.1.4 ai-comment-item.tsx)
- `end` — переводить status в `done`; finalize cursor-blink animation
- `error` — переводить status в `error`; показує retry CTA

Цей контракт — единий вхід в `streaming-text.tsx` reducer. Без нього streaming-UI не testable. Backend контракт повинен дзеркалити цей schema — повторно перевірити при першому реальному integration в Phase 2.

#### 2.1.5 `screens.jsx` → feature-folders

Декомпозиція бог-файлу (1086 рядків) на feature-folders. Жоден файл-screen НЕ має містити > 1 екрану.

```
features/
├── dashboard/components/        # dashboard-page, budget-overview-card, stats-row,
│                                  daily-task-card, recent-expenses-card, observations-preview-card
├── expenses/components/         # expenses-list-page, expense-day-group, expense-list-item,
│                                  expense-filter-bar, expense-form, category-picker,
│                                  amount-input, stop-screen-modal
├── budgets/components/          # budget-page, budget-summary-card, budget-history-list,
│                                  budget-history-item, multiplier-breakdown
├── analytics/components/        # analytics-page, analytics-tabs, category-breakdown-section,
│                                  trend-section, regret-section (з regret-heatmap inline),
│                                  export-section
├── shop/components/             # shop-page, shop-item-card, shop-item-detail,
│                                  shop-filter-bar, rarity-badge
├── inventory/components/        # inventory-page, inventory-tabs, inventory-item-card
├── observations/components/     # observations-page, observation-list, observation-item
├── reflections/components/      # reflections-page, reflection-card, reflection-emoji-buttons
└── profile/components/          # profile-page, settings-row, [form sections]
```

#### 2.1.6 Shared/ui widgets — final list (after iter-1 reconciliation)

| Файл | Статус | Призначення |
|---|---|---|
| `button.tsx` | UPGRADE | variants primary/secondary/ghost/danger/icon · sizes sm/md/lg |
| `card.tsx` | UPGRADE | variants flat/elevated/clickable |
| `input.tsx` | UPGRADE | leading/trailing icon · error state |
| `select.tsx` | UPGRADE | option list з search |
| `form-field.tsx` | UPGRADE | label + helper + error slot |
| `progress-bar.tsx` | UPGRADE | semantic states ok/warning/danger · big variant |
| `empty-state.tsx` | UPGRADE | optional illustration slot |
| `dialog.tsx` | UPGRADE | focus-trap, backdrop blur |
| `page-header.tsx` | OK | existing |
| `spinner.tsx` | OK | existing |
| `badge.tsx` | 🆕 | variants neutral/accent/success/warning/danger/streak |
| `toggle-switch.tsx` | 🆕 | accessible toggle (з refs ToggleSwitch) |
| `stat-card.tsx` | 🆕 | number + label + delta-arrow — **domain-neutral** (працює з будь-якими числами) |
| `threshold-bar.tsx` | 🆕 | progress bar з 3 semantic states (ok/warning/danger) + over-fill indicator — **renamed з BudgetBar** для P2 compliance. Props: `{ value, max, thresholds: [80, 100], big?: bool }` |
| `flame-counter.tsx` | 🆕 | flame-icon + number + milestone glow — **renamed з StreakCounter** для P2 compliance. Props: `{ value, milestones?: [7, 14, 30] }` |
| `weighted-dots.tsx` | 🆕 | 5-dot indicator з value 0..1 — **renamed з ObservationWeightDots** для P2 compliance. Props: `{ value, dotCount?: 5 }` |
| `theme-toggle.tsx` | 🆕 | next-themes toggle |
| `icons.tsx` | 🆕 | named-export barrel з 26 SVG icons |
| `category-icon.tsx` | 🆕 | використовує `CATEGORY_META` |
| `category-config.ts` | 🆕 | typed metadata map |
| `index.ts` | UPGRADE | barrel |

**Domain-named компоненти, які НЕ в shared/ui (relocated):**
- `BudgetBar` → не існує. `ThresholdBar` (domain-neutral) у shared/ui; **Budget-domain wrapper** `budget-bar.tsx` (тонкий wrapper, що передає `thresholds={[80, 100]}` і label) — в `features/budgets/components/`.
- `StreakCounter` → не існує. `FlameCounter` у shared/ui.
- `ObservationWeightDots` → не існує. `WeightedDots` у shared/ui.
- `RegretHeatmap` → `features/analytics/components/regret-heatmap.tsx` (внутрішній)
- `DonutChart`, `LineChart` → див. §2.5 charts decision
- `ActivityHeatmap` → `features/analytics/components/activity-heatmap.tsx` (внутрішній)
- `AICommentBubble` → `features/ai/components/ai-comment-item.tsx` (inline)

### 2.2 Правило: shared/ui vs features/<x>/components

**В `shared/ui/` потрапляє** лише те, що:
1. Використовується ≥2 features (зовні AI/agent/expenses/...)
2. **Не має знання бізнес-домену** — назва не містить domain-терм; props приймають abstract values (`value: number`, не `expense: Expense`)
3. Має чітко-задокументовані пропси та tests

**Cross-feature import контракт:**
- Граф `features/*` → `shared/*` дозволено
- Cross-feature (`features/expenses` → `features/ai`) **дозволено лише через `features/ai/index.ts` barrel** (НЕ deep imports)
- Enforced via Biome `noRestrictedImports` rule — див. §2.10
- Документована винятка: PetCat (`features/agent`) використовується в AI panel header — це лише через `features/agent/index.ts` barrel

### 2.3 State management

| Тип стану | Інструмент | Приклад |
|---|---|---|
| Server data (expenses, budgets, observations, shop items, comments) | **TanStack Query hooks** в `features/<x>/hooks/use-<x>.ts` | `useExpenses(filters)` |
| Form state (add expense, budget form, profile) | **React Hook Form + Zod** з `@expense-pet/shared` | `useForm({ resolver: zodResolver(expenseCreateSchema) })` |
| UI toggle, expanded, selected tab — local | `useState` в component | `const [tab, setTab] = useState('overview')` |
| Theme (light/dark) | `next-themes` provider | `useTheme()` |
| AI streaming connection | `use-sse` (existing) + reducer в `use-ai-stream.ts` | `useAIStream(commentId)` |
| Auth | Existing `AuthProvider` context | `useAuth()` |
| **Cross-component UI state** (sidebar collapsed, AI panel visible) | **Zustand-store з persist (`localStorage`)** — `shared/store/ui-store.ts` — committed у Foundation (Critic asked to commit now). 2 consumers (Sidebar collapse, AIPanel visibility) + може зрости (sidebar mobile drawer, command-palette open) → виправдане. | `useUiStore(s => s.aiPanelVisible)` |

**Zustand spec:**

```ts
// shared/store/ui-store.ts
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

type UiState = {
  sidebarCollapsed: boolean;
  aiPanelVisible: boolean;
  setSidebarCollapsed: (v: boolean) => void;
  setAiPanelVisible: (v: boolean) => void;
};

export const useUiStore = create<UiState>()(persist((set) => ({
  sidebarCollapsed: false,
  aiPanelVisible: true,
  setSidebarCollapsed: (sidebarCollapsed) => set({ sidebarCollapsed }),
  setAiPanelVisible: (aiPanelVisible) => set({ aiPanelVisible }),
}), { name: 'expense-pet-ui' }));
```

**Заборонено:** глобальний Redux/Context-wrapper для server state. Refs тримає everything в одному `useState` в app.jsx — prototype-anti-pattern.

### 2.4 Theme switching — SSR-safe mechanism

Architect callout: §2.4 раніше hand-waived FOUC. Спецификація:

1. **`next-themes` ThemeProvider** в `app/layout.tsx`:
   ```tsx
   <html lang="uk" suppressHydrationWarning>
     <body>
       <ThemeProvider attribute="data-theme" defaultTheme="system" enableSystem disableTransitionOnChange>
         {children}
       </ThemeProvider>
     </body>
   </html>
   ```
2. `suppressHydrationWarning` на `<html>` — пригнічує React hydration mismatch warning, бо `data-theme` атрибут інжектується pre-hydration скриптом від next-themes (вбудовано).
3. `disableTransitionOnChange` — пригнічує flash transition при toggle.
4. CSS: `:root` (light defaults) + `[data-theme="dark"] { ... }`.
5. `theme-toggle.tsx` з `aria-pressed` для a11y.

### 2.5 Charts library — committed in Foundation

Architect + Critic callout: «defer to Phase 4» було load-bearing. Спецификація:

**Decision: Recharts** для DonutChart і LineChart, **pure SVG** для RegretHeatmap і ActivityHeatmap.

**Rationale:**
- Recharts — popular, типізований, ~60kb gzipped (acceptable для analytics-heavy app)
- RegretHeatmap і ActivityHeatmap — нестандартні (categorical grid + day-cells), бібліотеки дають bloat без бенефіту
- Decision-point у Foundation phase (Phase 1) з bundle-budget gate: after install `recharts`, `npm run build` → перевірка main bundle gzip ≤ 320kb (320kb threshold = baseline + 60kb recharts + 10kb buffer; baseline вимірюється першою `next build` в Phase 1 ДО додавання recharts).
- **Pre-declared fallback** (Architect iter-2 callout): якщо recharts перевищує gate, fallback — `@visx/visx` (lower-level primitives, ~30kb для line+pie subset). Якщо visx теж exceeds — hand-rolled SVG (як в refs). НЕ deferred decision — pre-declared chain `recharts → visx → pure-SVG`. Документуємо результат spike у §8 Changelog.
- Декомпозиція ховає вибір — `features/analytics/components/line-chart.tsx` може поміняти implementation без change в consumer'ах. Component shape (intent-level, не точний recharts surface): `<LineChart data series xKey yKey />` — interface stable, internal implementation може swappable між трьома fallback options.

### 2.6 Routing mapping

| Refs `page` ID | Next.js Route | Status |
|---|---|---|
| `dashboard` | `/` | existing `(app)/page.tsx` |
| `expenses` | `/expenses` | existing |
| `addExpense` | `/expenses/new` | existing |
| `budget` | `/budgets` | existing |
| `analytics` | `/analytics` | NEW |
| `shop` | `/shop` | NEW |
| `inventory` | `/inventory` | NEW |
| `agent` | `/agent` | existing |
| `observations` | `/agent/observations` | NEW sub-route |
| `reflections` | `/reflections` | NEW |
| `profile` | `/profile` | existing |
| (auth) login/register | `/login`, `/register` | existing |
| `categories` | `/categories` | existing — лишається, використовується у setup |

**Add expense modal:** intercepted routes (`(.)expenses/new`) **defer to Phase 10 cleanup** — старт через звичайний route. Якщо UX-тестування покаже потребу — окремий PR.

### 2.7 Nav-config flag-gating mechanism (Architect callout)

Sidebar показує тільки готові routes під час transitional state. Spec:

```ts
// shared/layout/nav-config.ts
import type { ReactNode } from 'react';

export type NavItem = {
  id: string;
  href: string;
  label: string;
  icon: (props: { size?: number }) => ReactNode;
  badge?: string | number;
  enabled: boolean;  // ← flag-gating
};

export type NavGroup = {
  label?: string;
  items: NavItem[];
};

export const NAV_GROUPS: NavGroup[] = [
  { items: [
    { id: 'dashboard', href: '/', label: 'Головна', icon: IconHome, enabled: true },
    { id: 'expenses', href: '/expenses', label: 'Витрати', icon: IconList, enabled: true },
    { id: 'budgets', href: '/budgets', label: 'Бюджет', icon: IconWallet, enabled: true },
    { id: 'analytics', href: '/analytics', label: 'Аналітика', icon: IconChart, enabled: false },  // Phase 6
  ]},
  { label: 'Гра', items: [
    { id: 'shop', href: '/shop', label: 'Магазин', icon: IconShop, enabled: false },  // Phase 9
    { id: 'inventory', href: '/inventory', label: 'Інвентар', icon: IconBox, enabled: false },
  ]},
  { label: 'Кіт', items: [
    { id: 'agent', href: '/agent', label: 'Кіт', icon: IconCat, enabled: true },
    { id: 'observations', href: '/agent/observations', label: 'Спостереження', icon: IconEye, enabled: false },  // Phase 7
    { id: 'reflections', href: '/reflections', label: 'Рефлексії', icon: IconSparkle, enabled: false },  // Phase 8
  ]},
];
```

**Semantics:**
- `enabled=false` → Sidebar **не рендерить** item (рендериться лише `enabled=true`)
- Route file ВСЕ ОДНО може існувати з `not-found.tsx` placeholder, тому deep-link не 500 (а 404 з friendly message)
- Кожна phase змінює конкретний item на `enabled=true` як частину свого PR

### 2.8 Error / Loading / NotFound boundary strategy (Architect callout)

Next.js 16 App Router patterns. Кожна Phase, що додає route, **MUST** додати:

```
app/(app)/<route>/
├── page.tsx
├── loading.tsx           # Suspense fallback з shared/ui Skeleton
├── error.tsx             # Error boundary з shared/ui empty-state pattern
└── (опц) not-found.tsx   # для [id] routes
```

**Shared template:**
- `app/(app)/error.tsx` — global app-route error boundary (parent boundary)
- `app/(app)/loading.tsx` — global loading (skeleton page header + skeleton body)
- `app/global-error.tsx` — root error boundary
- Кожна phase-PR має додати **local** loading.tsx з skeleton-точним рівнем (наприклад analytics — skeleton charts)

**Acceptance:** після Phase 3+ кожен route з даними має локальний `loading.tsx` (Critic per-phase ask).

### 2.9 Accessibility specifics

Architect noticeably absent. Spec:

| Surface | Requirement |
|---|---|
| AI streaming feed | `<div role="log" aria-live="polite" aria-atomic="false">` — kожен новий comment announce'иться screen-reader'ом |
| Sidebar | `<nav aria-label="Головна навігація">` + `aria-current="page"` на active item |
| Theme toggle | `<button aria-pressed={isDark} aria-label="Перемкнути тему">` |
| Dialog/Modal | focus-trap (already в shared/ui/dialog) + `aria-labelledby` |
| Charts | `role="img" aria-label="опис чарту"` + текстова альтернатива (data-table fallback в `<details>`) |
| Color-blind | semantic states не лише кольором — також іконка (✓/!/✗) |
| Pet SVG | `<svg aria-label="Кіт у стані Happy в outfit Default">` (dynamic) |

### 2.10 Cross-feature import enforcement (Biome rule)

Critic fictional-mitigation callout — specify exact rule:

```jsonc
// biome.json (root)
{
  "linter": {
    "rules": {
      "style": {
        "noRestrictedImports": {
          "level": "error",
          "options": {
            "paths": {
              "*/features/*/components/*": "Заборонено deep import. Використовуй features/<x>/index.ts barrel.",
              "*/features/*/hooks/*": "Заборонено deep import.",
              "*/features/*/utils/*": "Заборонено deep import."
            }
          }
        }
      }
    }
  }
}
```

**Committed у Foundation phase** (Phase 1), щоб подальші phases не зможуть просочити deep imports.

⚠️ **Verify Biome version**: rule синтаксис може відрізнятися — Phase 1 deliverable перевірити рукою на одиному порушенні + зафіксувати alt-config якщо потрібен.

---

## 3. План виконання — фази (10 phases після merge)

> Кожна фаза = **окремий PR**. Foundation acceptance criteria — повний end-to-end shell, не build-artifact.

### Phase 1 — **Foundation** (tokens + atomic shared/ui + AppShell + theme + Zustand + Biome rule + charts spike)

**Files:**

**Tokens:**
- `apps/web/src/app/globals.css` — повний токен-set з `refs/.../styles.css` `:root` + `[data-theme="dark"]`

**Deps (verified):**
- `apps/web/package.json` — add `tailwind-merge`, `next-themes`, `zustand`, `recharts` (`clsx` вже є — verified)

**Shared utilities:**
- `apps/web/src/shared/utils/cn.ts` — `cn = clsx + tailwind-merge`
- `apps/web/src/shared/format/currency.ts` — `formatUAH(value, opts)` (NBSP-aware)
- `apps/web/src/shared/format/index.ts` — barrel

**Shared store:**
- `apps/web/src/shared/store/ui-store.ts` — Zustand UI store (sidebar + AI panel visibility)

**Shared icons:**
- `apps/web/src/shared/ui/icons.tsx` — single barrel з 26 named-export icons
- `apps/web/src/shared/ui/category-config.ts` — `CATEGORY_META` typed
- `apps/web/src/shared/ui/category-icon.tsx`

**Shared atoms:**
- `apps/web/src/shared/ui/badge.tsx` — 🆕
- `apps/web/src/shared/ui/toggle-switch.tsx` — 🆕
- `apps/web/src/shared/ui/threshold-bar.tsx` — 🆕 (renamed BudgetBar)
- `apps/web/src/shared/ui/flame-counter.tsx` — 🆕 (renamed StreakCounter)
- `apps/web/src/shared/ui/weighted-dots.tsx` — 🆕 (renamed ObservationWeightDots)
- `apps/web/src/shared/ui/stat-card.tsx` — 🆕
- `apps/web/src/shared/ui/theme-toggle.tsx` — 🆕
- `apps/web/src/shared/ui/button.tsx` — UPGRADE
- `apps/web/src/shared/ui/card.tsx` — UPGRADE
- `apps/web/src/shared/ui/input.tsx` — UPGRADE
- `apps/web/src/shared/ui/select.tsx` — UPGRADE
- `apps/web/src/shared/ui/progress-bar.tsx` — UPGRADE
- `apps/web/src/shared/ui/empty-state.tsx` — UPGRADE
- `apps/web/src/shared/ui/dialog.tsx` — UPGRADE
- `apps/web/src/shared/ui/form-field.tsx` — UPGRADE
- `apps/web/src/shared/ui/index.ts` — barrel

**Layout:**
- `apps/web/src/app/layout.tsx` — UPGRADE: `ThemeProvider` (next-themes) + `suppressHydrationWarning` + font config
- `apps/web/src/app/(app)/layout.tsx` — UPGRADE: компонувати `<AppShell>`
- `apps/web/src/app/(app)/loading.tsx` — 🆕 global loading boundary
- `apps/web/src/app/(app)/error.tsx` — 🆕 global error boundary
- `apps/web/src/app/global-error.tsx` — 🆕 root error boundary
- `apps/web/src/shared/layout/app-shell.tsx` — composition grid `sidebar / main / ai-panel`
- `apps/web/src/shared/layout/sidebar.tsx`
- `apps/web/src/shared/layout/sidebar-nav-item.tsx`
- `apps/web/src/shared/layout/sidebar-nav-section.tsx`
- `apps/web/src/shared/layout/sidebar-user-pill.tsx`
- `apps/web/src/shared/layout/sidebar-logo.tsx`
- `apps/web/src/shared/layout/nav-config.ts` — typed `NAV_GROUPS` з flag-gating (§2.7)
- `apps/web/src/shared/layout/ai-panel-slot.tsx` — empty placeholder shell

**Biome rule:**
- `/biome.json` — UPGRADE: додати `noRestrictedImports` (§2.10)

**Tests (smoke):**
- `apps/web/src/shared/ui/__tests__/badge.test.tsx`
- `apps/web/src/shared/ui/__tests__/threshold-bar.test.tsx`
- `apps/web/src/shared/ui/__tests__/flame-counter.test.tsx`
- `apps/web/src/shared/ui/__tests__/weighted-dots.test.tsx`
- `apps/web/src/shared/format/__tests__/currency.test.ts`

**Charts spike:**
- Встановити `recharts`, додати mini-demo в `app/(app)/page.tsx` (1 LineChart з mock data) → run `npm run build` → перевірити bundle gzip ≤ 320kb. Якщо exceed — спробувати `@visx/visx`, потім pure SVG (fallback chain §2.5). Документувати результат spike у §8 Changelog.

**Note (Architect iter-2 callout — Phase 1 size):** Phase 1 містить ~40 files і це найбільший PR проекту. Хоча кожен файл дрібний (≤150 рядків) і acceptance criteria концrete, reviewer cognitive load — підвищений. Soft-gate: якщо файл-counter перевищить 45, виокремити opcionальне Phase 1b (atomic-upgrade) як follow-up draft PR (зливаємо як єдиний milestone). Не блокує plan, але executor має це знати при PR creation.

**Acceptance:**
- [ ] `npm run typecheck` zero errors
- [ ] `npm run lint` zero errors (включаючи новий `noRestrictedImports`)
- [ ] `npm run build` passes
- [ ] `npm run test` passes (≥5 нових тестів)
- [ ] Bundle size: main route gzip ≤ 320kb (з recharts)
- [ ] Manual: `npm run dev` → login → `/` показує AppShell (Sidebar + main з placeholder + AI panel empty) + theme toggle → dark/light перемикає без FOUC
- [ ] Existing routes (`/expenses`, `/budgets`, etc.) живуть в AppShell, не зламані візуально
- [ ] Biome `noRestrictedImports` блокує штучний deep import — verified manually

### Phase 2 — **Pet character + AI Panel domain**

**Files:**
- `apps/web/src/features/agent/components/pet/pet-cat.tsx`
- `apps/web/src/features/agent/components/pet/pet-face.tsx`
- `apps/web/src/features/agent/components/pet/pet-outfit.tsx`
- `apps/web/src/features/agent/components/pet/pet-gender-accent.tsx`
- `apps/web/src/features/agent/components/pet/pet.types.ts`
- `apps/web/src/features/agent/components/pet/index.ts` — barrel
- `apps/web/src/features/agent/hooks/use-agent.ts` — **NEW** (verified: agent feature має лише `api.ts`, hooks/ ще немає)
- `apps/web/src/features/agent/index.ts` — barrel
- `apps/web/src/features/ai/components/ai-panel.tsx`
- `apps/web/src/features/ai/components/ai-panel-header.tsx`
- `apps/web/src/features/ai/components/streaming-text.tsx`
- `apps/web/src/features/ai/components/typing-indicator.tsx`
- `apps/web/src/features/ai/components/ai-comment-item.tsx`
- `apps/web/src/features/ai/components/ai-comment-feed.tsx` — звичайний scrollable list (no virtualization)
- `apps/web/src/features/ai/components/ai-comment-input.tsx`
- `apps/web/src/features/ai/components/ai-collapse-button.tsx`
- `apps/web/src/features/ai/ai.types.ts` — `AIStreamEvent` discriminated union (§2.1.4)
- `apps/web/src/features/ai/hooks/use-ai-comments.ts` — TQ — **NEW**
- `apps/web/src/features/ai/hooks/use-ai-stream.ts` — reducer над `use-sse`
- `apps/web/src/features/ai/index.ts` — barrel
- `apps/web/src/shared/layout/ai-panel-slot.tsx` — UPGRADE: підставити справжній AIPanel
- Tests: `pet-cat.test.tsx` (snapshot per state), `streaming-text.test.tsx` (incremental render), `ai-comment-feed.test.tsx`

**Acceptance:**
- [ ] PetCat рендериться у 4 states × 6 outfits × 3 gender без візуальних артефактів
- [ ] AI panel показує persistent header + feed з ≥3 mock коментарями
- [ ] StreamingText демонструє word-by-word reveal (Storybook-like демо на `/agent`)
- [ ] Collapse / expand AI panel працює, persisted через Zustand store
- [ ] `aria-live="polite"` on feed verified via DOM inspection
- [ ] `npm run typecheck && lint && build && test` pass

### Phase 3 — **Dashboard** (`/`)

**Files:**
- `apps/web/src/app/(app)/page.tsx` — UPGRADE: композиція `<DashboardPage />`
- `apps/web/src/app/(app)/loading.tsx` — UPGRADE (dashboard-specific skeleton)
- `apps/web/src/features/dashboard/components/dashboard-page.tsx`
- `apps/web/src/features/dashboard/components/budget-overview-card.tsx` (domain wrapper над ThresholdBar)
- `apps/web/src/features/dashboard/components/stats-row.tsx`
- `apps/web/src/features/dashboard/components/daily-task-card.tsx`
- `apps/web/src/features/dashboard/components/recent-expenses-card.tsx`
- `apps/web/src/features/dashboard/components/observations-preview-card.tsx`
- `apps/web/src/features/dashboard/hooks/use-dashboard.ts` — `useQueries` композит (експenses + budget + observations)
- `apps/web/src/features/dashboard/index.ts` — barrel
- `apps/web/src/features/budgets/components/budget-bar.tsx` — domain wrapper (передає `thresholds={[80, 100]}` до ThresholdBar)
- Tests: dashboard page renders, budget-bar shows 3 states

**Acceptance:**
- [ ] Dashboard рендериться без error під auth
- [ ] Real data з backend (TQ) — не mock
- [ ] ThresholdBar демонструє 3 states (ok/warning/danger)
- [ ] Loading skeleton показується ≤200ms (не білий екран)
- [ ] `npm run typecheck && lint && build && test` pass

### Phase 4 — **Expenses** (`/expenses`, `/expenses/new`, `/expenses/[id]`)

**Files:**
- `apps/web/src/app/(app)/expenses/page.tsx` — UPGRADE
- `apps/web/src/app/(app)/expenses/new/page.tsx` — UPGRADE
- `apps/web/src/app/(app)/expenses/[id]/page.tsx` — UPGRADE
- `apps/web/src/app/(app)/expenses/loading.tsx` — 🆕
- `apps/web/src/app/(app)/expenses/error.tsx` — 🆕
- `apps/web/src/app/(app)/expenses/[id]/not-found.tsx` — 🆕
- `apps/web/src/features/expenses/components/expenses-list-page.tsx`
- `apps/web/src/features/expenses/components/expense-day-group.tsx`
- `apps/web/src/features/expenses/components/expense-list-item.tsx`
- `apps/web/src/features/expenses/components/expense-filter-bar.tsx`
- `apps/web/src/features/expenses/components/expense-form.tsx`
- `apps/web/src/features/expenses/components/category-picker.tsx`
- `apps/web/src/features/expenses/components/amount-input.tsx`
- `apps/web/src/features/expenses/components/stop-screen-modal.tsx`
- `apps/web/src/features/expenses/hooks/use-expenses.ts` — UPGRADE
- `apps/web/src/features/expenses/utils/group-by-day.ts`
- `apps/web/src/features/expenses/utils/threshold-check.ts`
- `apps/web/src/features/expenses/index.ts` — barrel
- Tests: groupByDay, thresholdCheck units; expense-form RHF submit; stop-screen modal threshold trigger

**Acceptance:**
- [ ] Список згруповано по дням, фільтри працюють
- [ ] Add expense form з Zod-validation
- [ ] Stop-screen modal з'являється при > поточний reflection threshold % бюджету
- [ ] AI streaming запускається після save через `use-ai-stream`
- [ ] `nav-config.ts`: expenses item має `enabled: true` (вже з Phase 1)
- [ ] `npm run typecheck && lint && build && test` pass

### Phase 5 — **Budgets** (`/budgets`, `/budgets/[month]`)

**Files:**
- `apps/web/src/app/(app)/budgets/page.tsx` — UPGRADE
- `apps/web/src/app/(app)/budgets/[month]/page.tsx` — NEW
- `apps/web/src/app/(app)/budgets/loading.tsx` — 🆕
- `apps/web/src/app/(app)/budgets/error.tsx` — 🆕
- `apps/web/src/features/budgets/components/budget-page.tsx`
- `apps/web/src/features/budgets/components/budget-summary-card.tsx`
- `apps/web/src/features/budgets/components/budget-history-list.tsx`
- `apps/web/src/features/budgets/components/budget-history-item.tsx`
- `apps/web/src/features/budgets/components/multiplier-breakdown.tsx`
- `apps/web/src/features/budgets/hooks/use-budget.ts` — UPGRADE
- `apps/web/src/features/budgets/utils/multiplier-calc.ts` — SpendMultiplier × HonestyMultiplier
- `apps/web/src/features/budgets/index.ts` — barrel
- Tests: multiplier-calc unit, budget-summary-card render

**Acceptance:**
- [ ] `/budgets` показує current month + history list з real data
- [ ] `/budgets/[month]` deep-link працює
- [ ] Multiplier breakdown показує SpendMultiplier + HonestyMultiplier правильно
- [ ] Change-limit modal працює
- [ ] `npm run typecheck && lint && build && test` pass

### Phase 6 — **Analytics** (`/analytics`)

**Files:**
- `apps/web/src/app/(app)/analytics/page.tsx` — NEW
- `apps/web/src/app/(app)/analytics/loading.tsx` — 🆕 (skeleton charts)
- `apps/web/src/app/(app)/analytics/error.tsx` — 🆕
- `apps/web/src/features/analytics/components/analytics-page.tsx`
- `apps/web/src/features/analytics/components/analytics-tabs.tsx`
- `apps/web/src/features/analytics/components/category-breakdown-section.tsx`
- `apps/web/src/features/analytics/components/trend-section.tsx`
- `apps/web/src/features/analytics/components/regret-section.tsx`
- `apps/web/src/features/analytics/components/regret-heatmap.tsx` — feature-internal
- `apps/web/src/features/analytics/components/activity-heatmap.tsx`
- `apps/web/src/features/analytics/components/donut-chart.tsx` — recharts wrapper
- `apps/web/src/features/analytics/components/line-chart.tsx` — recharts wrapper
- `apps/web/src/features/analytics/components/export-section.tsx`
- `apps/web/src/features/analytics/hooks/use-analytics.ts`
- `apps/web/src/features/analytics/index.ts` — barrel
- `nav-config.ts` patch: `analytics` `enabled: true`
- Tests: regret-heatmap data binding, donut-chart props mapping

**Acceptance:**
- [ ] `/analytics` route з 4 tabs (overview/categories/trends/regret)
- [ ] RegretHeatmap читає real data, hover tooltips працюють
- [ ] CSV export downloadable file
- [ ] Bundle delta після додавання recharts charts ≤ +20kb gzip
- [ ] `aria-label` на чартах + data-table fallback
- [ ] `npm run typecheck && lint && build && test` pass

### Phase 7 — **Agent + Observations** (`/agent`, `/agent/observations`)

**Files:**
- `apps/web/src/app/(app)/agent/page.tsx` — UPGRADE
- `apps/web/src/app/(app)/agent/observations/page.tsx` — NEW
- `apps/web/src/app/(app)/agent/loading.tsx` — 🆕
- `apps/web/src/app/(app)/agent/error.tsx` — 🆕
- `apps/web/src/features/agent/components/agent-page.tsx`
- `apps/web/src/features/agent/components/agent-customization-form.tsx`
- `apps/web/src/features/agent/components/agent-personality-picker.tsx`
- `apps/web/src/features/agent/components/agent-outfit-picker.tsx`
- `apps/web/src/features/observations/components/observations-page.tsx`
- `apps/web/src/features/observations/components/observation-list.tsx`
- `apps/web/src/features/observations/components/observation-item.tsx`
- `apps/web/src/features/observations/components/observation-filter-bar.tsx`
- `apps/web/src/features/observations/hooks/use-observations.ts`
- `apps/web/src/features/observations/index.ts` — barrel
- `nav-config.ts` patch: `observations` `enabled: true`
- Tests: agent customization form RHF, observation-list filter logic

**Acceptance:**
- [ ] `/agent` дозволяє змінити ім'я/personality/outfit з RHF
- [ ] PetCat preview reflects вибір realtime
- [ ] `/agent/observations` показує реальний список з weight-dots
- [ ] Filter (active/dormant/recent) працює
- [ ] `npm run typecheck && lint && build && test` pass

### Phase 8 — **Reflections** (`/reflections`)

**Files:**
- `apps/web/src/app/(app)/reflections/page.tsx` — NEW
- `apps/web/src/app/(app)/reflections/loading.tsx` — 🆕
- `apps/web/src/app/(app)/reflections/error.tsx` — 🆕
- `apps/web/src/features/reflections/components/reflections-page.tsx`
- `apps/web/src/features/reflections/components/reflection-inbox.tsx`
- `apps/web/src/features/reflections/components/reflection-card.tsx`
- `apps/web/src/features/reflections/components/reflection-emoji-buttons.tsx`
- `apps/web/src/features/reflections/hooks/use-reflections.ts`
- `apps/web/src/features/reflections/index.ts` — barrel
- `nav-config.ts` patch: `reflections` `enabled: true`
- Tests: reflection-emoji submit mutation, inbox filter

**Acceptance:**
- [ ] `/reflections` inbox показує pending post-purchase checks
- [ ] Tap emoji submits answer, optimistic update працює
- [ ] AI panel реагує коментарем на reflection
- [ ] `npm run typecheck && lint && build && test` pass

### Phase 9 — **Shop + Inventory** (`/shop`, `/shop/[itemId]`, `/inventory`) — **mock fetcher**

> Stage 5 backend not yet live. Phase 9 будуємо UI з mocked TQ-fetcher, що повертає static fixtures. Coverage цієї phase в §5 — **mock-data, не real backend**.

**Files:**
- `apps/web/src/app/(app)/shop/page.tsx` — NEW
- `apps/web/src/app/(app)/shop/[itemId]/page.tsx` — NEW
- `apps/web/src/app/(app)/shop/loading.tsx`, `error.tsx` — 🆕
- `apps/web/src/app/(app)/shop/[itemId]/not-found.tsx` — 🆕
- `apps/web/src/app/(app)/inventory/page.tsx` — NEW
- `apps/web/src/app/(app)/inventory/loading.tsx`, `error.tsx` — 🆕
- `apps/web/src/features/shop/components/shop-page.tsx`
- `apps/web/src/features/shop/components/shop-item-card.tsx`
- `apps/web/src/features/shop/components/shop-item-detail.tsx`
- `apps/web/src/features/shop/components/shop-filter-bar.tsx`
- `apps/web/src/features/shop/components/rarity-badge.tsx` — internal, re-exported through barrel
- `apps/web/src/features/shop/__fixtures__/shop-items.ts` — mock data
- `apps/web/src/features/shop/hooks/use-shop-items.ts` — TQ з mock fetcher
- `apps/web/src/features/shop/index.ts` — barrel (RarityBadge re-export)
- `apps/web/src/features/inventory/components/inventory-page.tsx`
- `apps/web/src/features/inventory/components/inventory-tabs.tsx`
- `apps/web/src/features/inventory/components/inventory-item-card.tsx`
- `apps/web/src/features/inventory/hooks/use-inventory.ts`
- `apps/web/src/features/inventory/index.ts` — barrel
- `nav-config.ts` patch: `shop`, `inventory` `enabled: true`
- Tests: rarity-badge variants, shop-filter logic

**Acceptance:**
- [ ] `/shop` рендериться з mock items (4+ rarity-варіанти, ціна, owned-state)
- [ ] `/shop/[itemId]` deep-link → detail з PetCat preview
- [ ] `/inventory` показує mock owned items, "equip" викликає mock-mutation
- [ ] Документація в `shop/README.md`: «Vital — backend Stage 5 потрібний для прод»
- [ ] **Не вважається готовим для prod release** — gated по backend Stage 5
- [ ] **Mock-data типи звірені з `@expense-pet/shared`** Zod schemas як eventual API контракт (Critic iter-2 callout): коли backend Stage 5 з'явиться — `useShopItems` hook замінює fetcher на real HTTP, types вже узгоджені. Якщо `@expense-pet/shared` ще не має shop-schema — створити мінімальну Zod-схему `shopItemSchema` як placeholder в `packages/shared/src/schemas/shop.ts` для type-alignment (тонкий PR не блокує phase).
- [ ] `npm run typecheck && lint && build && test` pass

### Phase 10 — **Profile + Cleanup**

**Files:**
- `apps/web/src/app/(app)/profile/page.tsx` — UPGRADE
- `apps/web/src/app/(app)/profile/loading.tsx`, `error.tsx` — 🆕
- `apps/web/src/features/profile/components/profile-page.tsx`
- `apps/web/src/features/profile/components/settings-row.tsx`
- `apps/web/src/features/profile/components/account-section.tsx`
- `apps/web/src/features/profile/components/preferences-section.tsx`
- `apps/web/src/features/profile/components/notifications-section.tsx`
- `apps/web/src/features/profile/components/security-section.tsx`
- `apps/web/src/features/profile/hooks/use-profile.ts`
- `apps/web/src/features/profile/index.ts` — barrel

**Cleanup (same PR):**
- Видалити будь-які старі sub-components, не використані новою адаптацією
- Перевірити `apps/web/biome.json` зайвих warnings
- Bundle audit: `@next/bundle-analyzer` setup + report
- Lighthouse CI або manual: Performance ≥ 85, Accessibility ≥ 90 (gating)
- (Опц) Storybook 8+ setup на `shared/ui/*` — separate follow-up PR якщо не fits у цей

**Acceptance:**
- [ ] `/profile` секції з real data, edit-toggles persist
- [ ] Theme switcher in profile syncs з ThemeToggle in header
- [ ] No-warnings build (Biome)
- [ ] Bundle main route gzip ≤ 320kb (Phase 1 budget зберігається)
- [ ] Lighthouse Performance ≥ 85, Accessibility ≥ 90 (manual CLI run)
- [ ] No dead-code files (verified via `npx ts-prune` або manual sweep)

---

## 4. Risk Mitigations

| Ризик | Mitigation |
|---|---|
| **Transitional ugly state** (Foundation готова, частина сторінок ще стара) | `nav-config.ts` `enabled` flag (§2.7) — Sidebar показує тільки готові routes. Disabled route існує як `not-found.tsx` placeholder. |
| **Tailwind v4 token vs CSS var mismatch** | Token-mapping table в `globals.css` коментарями. Phase 1 deliverable — `npm run build` працює, всі utility-class resolved. |
| **Recharts bundle bloat** | Phase 1 spike з bundle-budget gate ≤ 320kb gzip. Якщо exceed — rollback до pure SVG. |
| **Pet SVG state×outfit×gender combinations** | Lookup-map'и в окремих файлах (§2.1.3), TS-exhaustive типи `Record<PetState, ...>`. |
| **AI streaming регресія** | `streaming-text.tsx` PURE (приймає text+speed), SSE — окремий `use-ai-stream.ts` reducer. Тести isolate. |
| **Cross-feature import smell** | Biome `noRestrictedImports` rule, committed у Phase 1 (§2.10). Manual verification: спробувати штучний deep import → expect lint error. |
| **`shared/ui` стає monolith** | Rule §2.2 enforced: no domain-named atoms (BudgetBar → ThresholdBar, etc). Critic phase повторно перевіряє на кожному PR. |
| **Theme FOUC** | `suppressHydrationWarning` + `disableTransitionOnChange` + next-themes pre-hydration script (§2.4). Phase 1 manual verification. |
| **Existing pages регресія при UPGRADE** | Кожен UPGRADE PR (Phase 3+) перед merge: візуальний smoke-check на staging + старі tests pass. TQ-hooks preservation в кожній фазі. |
| **Refs deprecated patterns (window globals)** | Не переносимо. Все ES modules. Refs — reference for UI, не для arch. |

---

## 5. Acceptance Criteria (Plan-level)

**Foundational:**
- [ ] Усі дизайн-токени з `refs/.../styles.css` присутні в `globals.css` + Tailwind `@theme` з тими ж семантичними іменами
- [ ] `shared/ui/icons.tsx` exports ≥26 named icons; `category-icon.tsx` + `category-config.ts` присутні
- [ ] `shared/ui/index.ts` barrel містить ≥18 atomic компонентів типізованих з TS
- [ ] `shared/format/currency.ts` `formatUAH()` має тести (NBSP, negative, zero, large)
- [ ] `shared/utils/cn.ts` присутній (clsx + tailwind-merge)
- [ ] `shared/store/ui-store.ts` Zustand persist setup
- [ ] **Жоден atom у `shared/ui/` не містить domain-терма в назві** (verified manually: grep -r "budget|streak|expense|observation" src/shared/ui/ → лише в comments/JSDoc, не в filenames/exports)

**Architecture:**
- [ ] Biome `noRestrictedImports` rule active (§2.10) — verified via штучний test-import
- [ ] Кожна feature має `components/`, `hooks/`, `index.ts` (де relevant — `utils/`, `__fixtures__/`)
- [ ] Жоден файл компонента не >250 рядків (target <150) — verified `find src -name '*.tsx' | xargs wc -l | awk '$1>250'`
- [ ] Жоден `useState` не зберігає server data (server state ONLY через TQ)
- [ ] `pet-cat.tsx` decomposed на ≥4 sub-components
- [ ] AI panel decomposed на ≥6 sub-components

**TypeScript:**
- [ ] `npm run typecheck` — zero errors
- [ ] No `any` у нових файлах (Biome warning enforced)
- [ ] `AIStreamEvent` discriminated union present у `features/ai/ai.types.ts`
- [ ] Кожен component має named export, props interface exported

**Build / lint / test:**
- [ ] `npm run build` — passes
- [ ] `npm run lint` — zero errors
- [ ] `npm run test` — все що додано має ≥1 smoke test
- [ ] Bundle size: main route bundle ≤ 320kb gzipped (з recharts)
- [ ] Lighthouse Performance ≥ 85, Accessibility ≥ 90 (Phase 10)

**Functional (per-phase scope, не plan-level):**
- [ ] Foundation: end-to-end shell працює (login + AppShell + theme toggle)
- [ ] Phase 3-10: усі routes з real backend (TQ) **окрім Phase 9 Shop/Inventory** (mock fetcher до Stage 5)
- [ ] Light/Dark toggle працює без FOUC (всі phases)
- [ ] AI panel persistent, real streaming через `use-sse` після Phase 2
- [ ] Кожен route після Phase 3+: presents `loading.tsx`, `error.tsx`, (де relevant) `not-found.tsx`

**Accessibility:**
- [ ] AI feed `role="log" aria-live="polite"`
- [ ] Sidebar `<nav aria-label>` + `aria-current`
- [ ] Theme toggle `aria-pressed`
- [ ] Pet SVG `aria-label` dynamic
- [ ] Charts `role="img" aria-label` + data-table fallback

---

## 6. Verification Steps (per phase)

| Phase | Verification (concrete commands) |
|---|---|
| 1 (Foundation) | `npm run typecheck && npm run lint && npm run build && npm test`. Manual: `npm run dev`, login → перевірити shell + theme toggle + bundle-analyzer report. Штучний deep import → expect Biome error. |
| 2 (Pet + AI) | Same + manual: `/agent` показує усі pet variants; AI panel feed з mock comments; streaming demo візуальний. DOM inspect: `aria-live="polite"` присутній. |
| 3 (Dashboard) | Same + manual: `/` показує real data; ThresholdBar 3 states demo; loading-skeleton flash <200ms. |
| 4 (Expenses) | Same + manual: add expense → AI streaming запускається; stop-screen modal triggers при > threshold %. |
| 5 (Budgets) | Same + manual: `/budgets`, `/budgets/2026-04` deep-link, multiplier breakdown показано. |
| 6 (Analytics) | Same + manual: `/analytics`, всі 4 tabs, hover на heatmap, CSV download. Re-run `npx @next/bundle-analyzer` — main route ≤320kb. |
| 7 (Agent + Obs) | Same + manual: agent customization save → PetCat update realtime; `/agent/observations` filter. |
| 8 (Reflections) | Same + manual: pending reflection submit → AI реакція. |
| 9 (Shop + Inv) | Same + manual: `/shop` mock items render; `/shop/[id]` deep-link; equip mock. README.md «requires backend Stage 5» present. |
| 10 (Profile + Cleanup) | Same + manual: `/profile` всі секції. **Lighthouse CLI:** `npx lighthouse http://localhost:3001 --only-categories=performance,accessibility --quiet` → Performance ≥85, A11y ≥90. `npx ts-prune` показує лише знаковий dead code. |

---

## 7. ADR — Architecture Decision Record

### Decision

Адаптувати `refs/claude design/` під `apps/web` через **layered phased rewrite (Option B, 10 phases після merge P1+P2)**: Foundation (Phase 1) — повний end-to-end shell з токенами/AppShell/theme/Zustand/Biome rule/charts spike; далі сторінка-за-сторінкою з verified increments. **Domain-named атоми перейменовано в neutral primitives** (ThresholdBar, FlameCounter, WeightedDots). **Charts library committed у Phase 1 з bundle-budget gate.**

### Drivers

1. **Архітектурна чистота** — користувач явно вимагає (feature-folders, atomic primitives без domain-leak, чисті шари, enforced Biome rule)
2. **Перевикористання** — користувач явно вимагає (shared/ui без бізнес-знання, single-source-of-truth tokens, neutral primitives reused через domain wrappers)
3. **Reviewability** — solo-developer, потрібні дрібні PR з user-visible value (не build-artifact)

### Alternatives considered

- **Option A — Big-bang rewrite** — invalidated через D3 (нерев'юебельний PR на 50+ файлів). Architect steelman counter (малий codebase) acknowledged але cognitive load все одно зависокий.
- **Option C — Parallel feature branches** — invalidated для solo-setup; може стати relevant якщо команда розширюється у Phase 3+

### Why chosen

Option B з Foundation-as-shippable (iter-1 architect synthesis): єдиний варіант що задовольняє ВСІ 3 drivers + дає user-visible result у Phase 1 (не лише tokens). Foundation-first гарантує consistency, phased rollout — incremental review, feature-folders — архітектурна чистота. Neutral-primitive renaming закриває P2 violation що був у iter-1.

### Consequences

**Позитивні:**
- Кожен PR ≤15 файлів — швидкий review
- Foundation готова — паралелізація стає можливою якщо команда росте
- Feature-folder boundary enforced (Biome rule) — не аspirational
- Neutral primitives reusable beyond поточного домену
- Charts decision committed, не deferred — рanке detection bloat
- Refs (Claude Design) лишається як reference, не як live-code

**Негативні:**
- 10 PRs vs 1 — більше merge-overhead
- Transitional state на 1-2 тижні (Foundation готова, частина сторінок ще старі) — пом'якшено nav-config flag-gating
- Потребує дисципліни — не мерджити Phase X поки Phase X-1 не повністю green
- Phase 9 (Shop/Inventory) — mock-only, не shippable production до backend Stage 5
- `ts-prune` setup потребує initial config

**Mitigation:** §4 risks table + acceptance criteria жорсткі + §2.10 lint enforcement + §2.5 charts gate.

### Follow-ups

- **Mobile (apps/mobile):** окремий план адаптації — refs стосується тільки web. Mobile успадковує **дизайн-токени** з web. Опція: extract `@expense-pet/design-tokens` package у Phase 10 retrospective.
- **Storybook на shared/ui** — corner-stone documenting + visual regression. Окремий PR після Phase 10.
- **Visual regression** — Playwright screenshot testing per page. Окремо.
- **i18n (`next-intl`)** — окремо. Поки що mock-тексти укр inline.
- **Intercepted routes для add-expense modal** — Phase 11+ якщо UX потребує.
- **Backend Stage 5 integration** — Phase 9 mock fetcher swap to real `use-shop-items.ts` після ai/shop backend готовий.

---

## 8. Changelog

- **2026-05-24 (iter 1)** — Initial draft (ralplan consensus). Option B selected (12 phases). Foundation-first.
- **2026-05-24 (iter 2)** — Applied Architect + Critic feedback:
  - **Merged Phase 1+2 → Foundation** (10 phases total) з user-visible acceptance (login+shell+theme працює)
  - **Renamed domain-leaked atoms:** BudgetBar→ThresholdBar, StreakCounter→FlameCounter, ObservationWeightDots→WeightedDots
  - **Reconciled §2.1.6 vs §2.2:** RegretHeatmap, DonutChart, LineChart, ActivityHeatmap moved out of shared/ui to feature-internal
  - **Charts decision committed in Foundation:** Recharts для line/donut з bundle-budget gate (≤320kb gzip); pure SVG для heatmaps
  - **Verified deps:** `clsx` already present; `tailwind-merge`, `next-themes`, `zustand`, `recharts` додаються в Foundation
  - **Specified Biome `noRestrictedImports` rule** (§2.10) committed у Foundation
  - **Added §2.7 nav-config flag-gating spec** (typed `NavItem { enabled }`)
  - **Added §2.8 Error/Loading/NotFound boundary strategy** — кожна phase додає local loading.tsx/error.tsx
  - **Added §2.9 Accessibility specifics** для AI feed, Sidebar, theme toggle, charts, pet SVG
  - **Added AI SSE event-schema typed discriminated union** (`AIStreamEvent` в §2.1.4)
  - **Committed Zustand store** у Foundation (§2.3) — 2+ consumers вже встановлено
  - **Phase 3 use-agent.ts marked NEW** (verified: agent feature має лише `api.ts`)
  - **Collapsed Phase 12 into Phase 10** (Profile + Cleanup)
  - **Per-phase acceptance blocks** для Phases 5-10 (~5 criteria each)
  - **Icons: single barrel `icons.tsx`** замість 26 окремих файлів (tree-shakeable ESM)
  - **Phase 9 Shop scope clarified:** explicit mock fetcher + README warning + per-phase functional criterion
  - **Existing pages regression risk** додано в §4
  - **Architecture acceptance** додано «No domain-term in shared/ui filenames» з verification grep command
- **2026-05-24 (iter 2 consensus reached)** — Architect APPROVE + Critic APPROVE 24/24. Applied executor-time improvements з reviewers:
  - **§2.1.2:** `category-config.ts` relocated `shared/ui/` → `shared/category/` (Architect callout: `Category` — domain-term, не належить до `shared/ui/`)
  - **§2.1.4:** AI SSE `observation` event variant додано `observationDesc` + явний reducer-consumer contract (token=append, observation=append-list, не mutate); `AIComment.observation?: string` → `AIComment.observations: { tag, desc }[]`
  - **§2.5:** pre-declared fallback chain `recharts → @visx/visx → pure-SVG` (замість hand-waved rollback)
  - **§Phase 1:** додано soft-gate ≤45 files з opt-in Phase 1b draft PR для atomic-upgrade
  - **§Phase 9 acceptance:** mock-data types звірені з `@expense-pet/shared` Zod schemas; placeholder Zod schema допустимий
  - Status header оновлено до «consensus reached»
- **2026-05-24 (Phase 1 charts spike):** recharts bundle measurement = 266kb gzip (First Load JS для `/` route: recharts+page chunk 98kb + React/Next shared 168kb). Verdict: **GO** — gate ≤320kb passed. Recharts залишається. Spike demo збережено у `apps/web/src/app/(app)/_charts-spike/line-chart-demo.tsx` для Phase 6 Analytics reference. Biome 2.3.15 `noRestrictedImports` correction: `paths` glob не підтримується — використано `patterns[].group` замість.
