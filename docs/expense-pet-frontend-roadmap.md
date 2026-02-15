# Expense Pet — Фронтенд-роадмап

## Что предполагается, что ты уже знаешь
- React (компоненты, хуки, useState/useEffect)
- TypeScript (базовый уровень)
- CSS (любой подход)

## Что будет новым (и где учим)
- TanStack Query — этап 0
- Роутинг (React Router или TanStack Router) — этап 0
- Форма-менеджмент (React Hook Form + Zod) — этап 0
- JWT auth flow на клиенте — этап 0
- Charting (Recharts или Chart.js) — этап 6
- PWA, Service Workers, Workbox — этап 7
- IndexedDB — этап 7
- tRPC client — этап 8
- WebSocket client (Socket.io-client) — этап 10

---

## Этап 0 — Фундамент фронтенда (параллельно с бэкендом)

### 0.1 — Проект и инструменты (день 1–2)

**Что делаем:**
- Инициализация `apps/web` (Vite + React + TypeScript)
- Настройка линтинга: ESLint + Prettier
- Структура папок (ниже)
- Установка зависимостей: react-router-dom, @tanstack/react-query, react-hook-form, zod, @hookform/resolvers

**Структура папок:**
```
apps/web/src/
├── app/                  # корневой App.tsx, провайдеры, роутер
├── pages/                # страницы (по роуту)
│   ├── auth/
│   ├── dashboard/
│   ├── expenses/
│   └── settings/
├── features/             # бизнес-логика по фичам
│   ├── auth/
│   │   ├── api.ts        # fetch-функции к бэкенду
│   │   ├── hooks.ts      # useLogin, useRegister, useUser
│   │   ├── types.ts
│   │   └── components/   # LoginForm, RegisterForm
│   └── expenses/
│       ├── api.ts
│       ├── hooks.ts
│       ├── types.ts
│       └── components/
├── shared/               # переиспользуемое
│   ├── ui/               # Button, Input, Modal, Card...
│   ├── hooks/            # useMediaQuery, useDebounce...
│   ├── lib/              # httpClient, formatCurrency, formatDate
│   └── layouts/          # MainLayout, AuthLayout
└── assets/
```

**Чему учишься:**
- Feature-based структура (вместо "components/hooks/utils" свалки)
- Зачем разделять pages и features

---

### 0.2 — HTTP-клиент и auth (день 3–5)

**Что делаем:**
- `httpClient.ts` — обёртка над fetch с базовыми штуками:
  - baseURL из env
  - автоподстановка `Authorization: Bearer <token>`
  - автоматический refresh при 401
  - JSON-парсинг ответов
- Хранение токенов: access token в памяти (переменная), refresh token в httpOnly cookie (ставит бэкенд) или в localStorage (проще для старта)
- Страницы: Login, Register
- Protected routes: редирект на /login если нет токена
- AuthProvider (React Context): `user`, `isAuthenticated`, `login()`, `logout()`

**Пример httpClient (упрощённый):**
```typescript
// shared/lib/httpClient.ts

const BASE_URL = import.meta.env.VITE_API_URL;

let accessToken: string | null = null;

export const setAccessToken = (token: string | null) => {
  accessToken = token;
};

export const httpClient = async <T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> => {
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...(accessToken && { Authorization: `Bearer ${accessToken}` }),
    ...options.headers,
  };

  const response = await fetch(`${BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (response.status === 401) {
    // попробовать refresh, повторить запрос
    // если refresh тоже 401 — logout
  }

  if (!response.ok) {
    throw new ApiError(response.status, await response.json());
  }

  return response.json();
};
```

**Чему учишься:**
- Как устроен JWT flow на клиенте
- Паттерн: access в памяти, refresh в cookie
- Interceptor-подобная логика без axios
- React Context для глобального состояния auth

---

### 0.3 — TanStack Query: первое знакомство (день 5–8)

**Зачем TanStack Query (он же React Query):**
Ты наверняка делал `useEffect` + `useState` + `loading` + `error` для каждого запроса.
TanStack Query заменяет всё это, плюс даёт: кеширование, автоматический refetch,
optimistic updates, retry, и позже — offline persistence.

**Что делаем:**
- `QueryClientProvider` в корне приложения
- Первый query: `useExpenses()` — загрузка списка трат
- Первая mutation: `useCreateExpense()` — создание траты с инвалидацией кеша
- Понимание ключей: `['expenses', { month, category }]`

**Пример — до и после:**

```typescript
// ❌ БЕЗ React Query — руками
function useExpenses(month: string) {
  const [data, setData] = useState<Expense[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    setLoading(true);
    httpClient<Expense[]>(`/expenses?month=${month}`)
      .then(setData)
      .catch(setError)
      .finally(() => setLoading(false));
  }, [month]);

  return { data, loading, error };
}

// ✅ С React Query — декларативно
function useExpenses(month: string) {
  return useQuery({
    queryKey: ['expenses', { month }],
    queryFn: () => httpClient<Expense[]>(`/expenses?month=${month}`),
  });
}
// Возвращает { data, isLoading, error } + кеширование, refetch, staleTime и т.д.
```

**Пример — mutation с инвалидацией:**
```typescript
function useCreateExpense() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateExpenseInput) =>
      httpClient<Expense>('/expenses', {
        method: 'POST',
        body: JSON.stringify(data),
      }),
    onSuccess: () => {
      // после создания — обновить список трат
      queryClient.invalidateQueries({ queryKey: ['expenses'] });
    },
  });
}
```

**Ключевые концепции (выучить на этом этапе):**
- `queryKey` — как ключ кеша, от него зависит refetch и инвалидация
- `staleTime` — как долго данные считаются свежими (не делать рефетч)
- `gcTime` — как долго держать в кеше после размонтирования
- `invalidateQueries` — пометить данные устаревшими после мутации
- `enabled` — условный запрос (не делать запрос пока нет userId)

**Чему учишься:**
- Декларативный data fetching vs императивный useEffect
- Cache invalidation стратегии
- Separation: api.ts (fetch-функции) → hooks.ts (React Query обёртки) → components (UI)

---

### 0.4 — Формы: React Hook Form + Zod (день 8–10)

**Зачем React Hook Form:**
Управление формами руками (onChange каждого поля, валидация, ошибки, submit) —
это куча бойлерплейта. RHF делает формы декларативными и быстрыми (uncontrolled по умолчанию).

**Зачем Zod:**
Ты уже будешь описывать схемы валидации на бэке (Zod). Те же схемы можно
переиспользовать на фронте через `packages/shared`. Один источник правды.

**Что делаем:**
- Форма создания траты: amount, category (select), description, date
- Форма логина / регистрации
- Валидация через Zod schema + @hookform/resolvers/zod
- Отображение ошибок под полями

**Пример:**
```typescript
// packages/shared/src/schemas/expense.ts (общий пакет!)
import { z } from 'zod';

export const createExpenseSchema = z.object({
  amount: z.number().positive('Сумма должна быть больше 0'),
  category: z.enum(['food', 'transport', 'entertainment', 'shopping', 'bills', 'health', 'other']),
  description: z.string().max(200).optional(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
});

export type CreateExpenseInput = z.infer<typeof createExpenseSchema>;

// apps/web/src/features/expenses/components/ExpenseForm.tsx
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { createExpenseSchema, CreateExpenseInput } from '@expense-pet/shared';

function ExpenseForm({ onSubmit }: { onSubmit: (data: CreateExpenseInput) => void }) {
  const { register, handleSubmit, formState: { errors } } = useForm<CreateExpenseInput>({
    resolver: zodResolver(createExpenseSchema),
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <input type="number" step="0.01" {...register('amount', { valueAsNumber: true })} />
      {errors.amount && <span>{errors.amount.message}</span>}

      <select {...register('category')}>
        <option value="food">Еда</option>
        {/* ... */}
      </select>

      <input type="text" {...register('description')} />
      <input type="date" {...register('date')} />

      <button type="submit">Сохранить</button>
    </form>
  );
}
```

**Чему учишься:**
- Uncontrolled vs controlled формы (RHF — uncontrolled, это быстрее)
- Schema-based валидация (один Zod schema — бэк + фронт)
- `register`, `handleSubmit`, `formState.errors`
- Монорепо: импорт из `@expense-pet/shared`

---

### 0.5 — Роутинг и лейауты (день 10–12)

**Что делаем:**
- React Router v6 (или TanStack Router если хочется type-safe роутинг)
- Два лейаута: AuthLayout (логин/регистрация) и MainLayout (навигация + контент)
- Страницы: `/login`, `/register`, `/dashboard`, `/expenses`, `/expenses/new`, `/settings`
- Нижняя навигация (mobile-first): Dashboard, Траты, Настройки
- ProtectedRoute: редирект на /login если не авторизован

**Структура роутов:**
```typescript
// app/router.tsx
<Routes>
  {/* Публичные */}
  <Route element={<AuthLayout />}>
    <Route path="/login" element={<LoginPage />} />
    <Route path="/register" element={<RegisterPage />} />
  </Route>

  {/* Защищённые */}
  <Route element={<ProtectedRoute />}>
    <Route element={<MainLayout />}>
      <Route path="/" element={<DashboardPage />} />
      <Route path="/expenses" element={<ExpensesPage />} />
      <Route path="/expenses/new" element={<NewExpensePage />} />
      <Route path="/settings" element={<SettingsPage />} />
    </Route>
  </Route>
</Routes>
```

**Чему учишься:**
- Nested layouts в React Router
- Паттерн ProtectedRoute через Outlet
- Mobile-first навигация

---

### 0.6 — UI-кит и стилизация (параллельно)

**Выбери один подход и придерживайся:**

| Подход | Плюсы | Минусы |
|--------|-------|--------|
| **Tailwind CSS** | Быстро, консистентно, хорошая документация | Длинные className, нужно привыкнуть |
| **CSS Modules** | Нет зависимостей, изоляция стилей | Больше файлов, нет готовых утилит |
| **shadcn/ui + Tailwind** | Готовые красивые компоненты, копируешь в проект | Зависимость от Tailwind, overhead для простых вещей |

**Рекомендация:** shadcn/ui + Tailwind. Ты получишь готовые Input, Button, Select, Dialog,
Card, Toast — и сможешь сфокусироваться на логике, а не на вёрстке. Компоненты
копируются в твой проект (не node_modules), так что полный контроль.

**Минимальный UI-кит (свой или shadcn):**
- Button (variants: primary, secondary, ghost, destructive)
- Input + Label + ErrorMessage
- Select
- Card
- Modal / Dialog
- Toast / Notification
- Spinner / Skeleton
- BottomNav (мобильная навигация)

---

### Этап 0 — Definition of Done (фронтенд)
- [ ] Vite + React + TS настроен и запускается
- [ ] Роутинг с защищёнными страницами
- [ ] Login / Register работают с бэкендом
- [ ] CRUD трат: список, создание (форма с валидацией), редактирование, удаление
- [ ] Фильтр трат по дате и категории
- [ ] TanStack Query для всех запросов (ни одного useEffect+fetch)
- [ ] Mobile-first вёрстка с нижней навигацией

---

## Этап 1 — Бюджет и дашборд

### Что делаем (фронт)
- Страница настройки бюджета (форма: сумма, валюта, месяц)
- **Dashboard**: прогресс-бар бюджета (потрачено / бюджет)
- Отображение заработанных Monthly Points
- Баланс очков (крупно, на главной)
- Цветовая индикация: зелёный (< 80%), жёлтый (80–100%), красный (> 100%)

### Новые навыки
- Компонент ProgressBar (или CircularProgress)
- Форматирование валюты: `Intl.NumberFormat`
- Условный рендеринг на основе данных (цвета, иконки)

### Definition of Done (фронтенд)
- [ ] Можно задать бюджет
- [ ] Dashboard показывает прогресс визуально
- [ ] Видны очки за текущий / прошлый месяц

---

## Этап 2 — Honesty Score

### Что делаем (фронт)
- **Календарь-хитмэп** активности (как на GitHub): дни с логами подсвечены
- Отображение HonestyMultiplier и его влияния на очки
- Nudge-баннер: «Ты не логировал траты 3 дня — стрик горит!»

### Новые навыки
- Кастомный компонент хитмэпа (или библиотека react-calendar-heatmap)
- Работа с массивом дат: группировка, заполнение пустых дней
- Conditional UI: баннеры и nudges на основе данных

### Definition of Done (фронтенд)
- [ ] Хитмэп отображается корректно
- [ ] Виден множитель и его эффект на очки
- [ ] Nudge появляется при неактивности

---

## Этап 3 — Дейлики + стрик

### Что делаем (фронт)
- Карточка дейлика на главной (сегодняшнее задание)
- Статус: pending → completed (с анимацией ✓)
- Счётчик стрика + милестоуны (🔥 7 дней! 🔥🔥 14 дней!)
- История дейликов (список за неделю)

### Новые навыки
- Микро-анимации: CSS transitions / Framer Motion для completion
- Стейт-переходы в UI: pending → completed → expired
- Polling или refetch по таймеру (TanStack Query `refetchInterval`)

### Definition of Done (фронтенд)
- [ ] Дейлик виден на дашборде
- [ ] Completion с визуальным фидбеком
- [ ] Стрик отображается с milestone бейджами

---

## Этап 4 — Reflection System

### Что делаем (фронт)
- **Pre-purchase стоп-экран**: модалка при вводе крупной суммы
  - «Это X% от бюджета. Запланировано? Отложить на 24ч?»
  - Кнопки: «Всё равно добавить» / «Сохранить как черновик»
- **Post-purchase карточка**: в списке непроверенных рефлексий
  - «Покупка X за Y₴ — N дней назад. Доволен?»
  - 3 кнопки: 😊 / 😐 / 😞
- Список черновиков (отложенные покупки)
- Бейдж на навигации: количество pending reflections

### Новые навыки
- Intercepting logic: при submit формы трат → проверить сумму → показать модалку
- Badge/notification dot на навигации
- Conditional mutation flow: форма → проверка → модалка → решение → mutation

### Definition of Done (фронтенд)
- [ ] Крупная трата триггерит стоп-экран
- [ ] Черновики видны и редактируемы
- [ ] Post-purchase рефлексия: 3 варианта ответа
- [ ] Бейдж на навигации с pending количеством

---

## Этап 5 — Магазин и питомец

### Что делаем (фронт)
- **Страница магазина**: сетка предметов с ценами и превью
- Кнопка «Купить» → подтверждение → анимация покупки
- **Инвентарь**: мои предметы + кнопка «Надеть»
- **Питомец (начальный UI)**:
  - SVG или спрайт-лист с состояниями (happy, neutral, grumpy, sleeping)
  - Выбор состояния на основе данных (стрик, бюджет, активность)
  - Пузырь с фразой (захардкоженные по личности)
- **Настройки**: выбор личности питомца

### Новые навыки
- CSS Grid для каталога
- Optimistic updates: купил → сразу показать в инвентаре → откатить если ошибка
- Спрайты / SVG-анимации для питомца
- State-driven визуал: данные с бэка → состояние питомца → нужный спрайт + фраза

**Оптимистичное обновление (пример):**
```typescript
function usePurchaseItem() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (itemId: string) =>
      httpClient('/shop/purchase', { method: 'POST', body: JSON.stringify({ itemId }) }),

    // Оптимистично: сразу добавить в инвентарь
    onMutate: async (itemId) => {
      await queryClient.cancelQueries({ queryKey: ['inventory'] });
      const previous = queryClient.getQueryData(['inventory']);
      queryClient.setQueryData(['inventory'], (old) => [...old, { itemId, purchasedAt: new Date() }]);
      return { previous };
    },

    // Если ошибка — откатить
    onError: (_err, _itemId, context) => {
      queryClient.setQueryData(['inventory'], context?.previous);
    },

    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['inventory'] });
      queryClient.invalidateQueries({ queryKey: ['points-balance'] });
    },
  });
}
```

### Definition of Done (фронтенд)
- [ ] Магазин с каталогом и покупкой
- [ ] Инвентарь с экипировкой
- [ ] Питомец визуально реагирует на данные
- [ ] Фразы зависят от выбранной личности

---

## Этап 6 — Аналитика

### Что делаем (фронт)
- **Recharts** (или Chart.js): pie chart трат по категориям
- Line chart: тренд трат по месяцам
- Regret heatmap: таблица категория × месяц, цвет = % рефлексий «жалею»
- Переключатель периода: этот месяц / 3 месяца / полгода / год
- Кнопка «Экспорт CSV»

### Новые навыки
- Библиотека графиков (Recharts — проще, хорошо работает с React)
- Трансформация данных: бэкенд отдаёт сырые агрегаты → фронт форматирует для графиков
- Responsive charts (разный размер на мобайле и десктопе)
- Скачивание файла: `Blob` + `URL.createObjectURL` + `<a download>`

**Пример Recharts:**
```typescript
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';

const COLORS = ['#FF6384', '#36A2EB', '#FFCE56', '#4BC0C0', '#9966FF'];

function CategoryPieChart({ data }: { data: { category: string; total: number }[] }) {
  return (
    <ResponsiveContainer width="100%" height={300}>
      <PieChart>
        <Pie data={data} dataKey="total" nameKey="category" cx="50%" cy="50%">
          {data.map((_, i) => (
            <Cell key={i} fill={COLORS[i % COLORS.length]} />
          ))}
        </Pie>
        <Tooltip formatter={(value: number) => formatCurrency(value)} />
      </PieChart>
    </ResponsiveContainer>
  );
}
```

### Definition of Done (фронтенд)
- [ ] Pie chart по категориям
- [ ] Line chart трендов
- [ ] Regret heatmap
- [ ] CSV-экспорт скачивается

---

## Этап 7 — PWA + Offline

### Что делаем (фронт)
- **manifest.json**: иконки, цвета, display: standalone
- **Workbox** (через vite-plugin-pwa): precache статики + runtime cache API-запросов
- **Offline UI**: баннер «Вы офлайн», показ кешированных данных
- **Offline мутации**: TanStack Query persistence + paused mutations
- **A2HS**: промо-баннер «Установить приложение» + инструкция для iOS

### Новые навыки (много нового!)

**Service Worker — что это:**
Скрипт, работающий в фоне браузера (отдельный от страницы). Перехватывает сетевые запросы
и может отдать ответ из кеша. Workbox — библиотека от Google, которая упрощает написание SW.

**Workbox-стратегии (ключевое):**
```
CacheFirst      — сначала кеш, потом сеть (статика: JS, CSS, изображения)
NetworkFirst    — сначала сеть, потом кеш (API: свежие данные, но работает офлайн)
StaleWhileRevalidate — отдать из кеша + обновить в фоне (баланс свежести и скорости)
```

**TanStack Query offline persistence:**
```typescript
import { PersistQueryClientProvider } from '@tanstack/react-query-persist-client';
import { createSyncStoragePersister } from '@tanstack/query-sync-storage-persister';
// или createIDBPersister для IndexedDB

const persister = createSyncStoragePersister({
  storage: window.localStorage, // для старта, позже — IndexedDB
});

// В корне приложения:
<PersistQueryClientProvider client={queryClient} persistOptions={{ persister }}>
  <App />
</PersistQueryClientProvider>

// Теперь query cache сохраняется при закрытии вкладки и восстанавливается при открытии!
```

**Paused mutations (офлайн-мутации):**
```typescript
const queryClient = new QueryClient({
  defaultOptions: {
    mutations: {
      // Если офлайн — поставить мутацию на паузу, не выбрасывать ошибку
      networkMode: 'offlineFirst',
    },
  },
});

// При восстановлении сети:
onlineManager.subscribe(() => {
  if (onlineManager.isOnline()) {
    queryClient.resumePausedMutations();
  }
});
```

**IndexedDB** — когда localStorage мало:
- localStorage: 5–10 MB, синхронный, только строки
- IndexedDB: сотни MB, асинхронный, хранит объекты
- Для query cache: idb-keyval (простая обёртка) или Dexie.js (удобнее)

### Definition of Done (фронтенд)
- [ ] Приложение можно установить (A2HS) на Android и iOS
- [ ] Статика кешируется, приложение открывается офлайн
- [ ] API-данные видны офлайн (из кеша)
- [ ] Мутации, сделанные офлайн, отправляются при reconnect
- [ ] Баннер «Вы офлайн» / «Снова онлайн»

---

## Этап 8 — Миграция на tRPC client

### Что делаем (фронт)
- Заменить `httpClient` + ручные fetch на tRPC client
- Убрать ручные типы из `features/*/types.ts` — типы приходят от сервера автоматически
- Настроить tRPC + TanStack Query интеграцию (@trpc/react-query)

### Что меняется

**До (REST):**
```typescript
// features/expenses/api.ts
export const getExpenses = (month: string) =>
  httpClient<Expense[]>(`/expenses?month=${month}`);

// features/expenses/hooks.ts
export const useExpenses = (month: string) =>
  useQuery({ queryKey: ['expenses', { month }], queryFn: () => getExpenses(month) });
```

**После (tRPC):**
```typescript
// Никаких api.ts и types.ts! Типы идут от сервера.
export const useExpenses = (month: string) =>
  trpc.expenses.list.useQuery({ month });

// Автокомплит: trpc.expenses. → list, create, update, delete
// Типы ответа: автоматически Expense[] без ручного дженерика
```

### Новые навыки
- tRPC client setup: createTRPCReact, links (httpBatchLink)
- Понимание что tRPC и TanStack Query — не конкуренты (tRPC использует TQ под капотом)
- Удаление бойлерплейта: больше не нужны api.ts, types.ts для каждой фичи

### Definition of Done (фронтенд)
- [ ] Все запросы через trpc.*
- [ ] Автокомплит работает от бэкенд-роутеров
- [ ] Ни одного ручного типа для API-ответов

---

## Этап 10 — WebSocket client

### Что делаем (фронт)
- Socket.io-client подключение с авторизацией
- При получении события → `queryClient.invalidateQueries` или `setQueryData`
- Toast-уведомления: «Трата добавлена с другого устройства»
- Live pet reactions: питомец меняет состояние в реальном времени

### Новые навыки
- WebSocket lifecycle: connect, disconnect, reconnect
- Паттерн: WS для уведомлений, HTTP для мутаций (не мутировать через WS)
- Интеграция WS с TanStack Query cache

### Definition of Done (фронтенд)
- [ ] Мультидевайс: изменение на телефоне → обновление на десктопе
- [ ] Toast при внешних изменениях

---

## Порядок изучения (шпаргалка)

```
Этап 0:  React Router → TanStack Query → React Hook Form + Zod → httpClient + JWT
Этап 1:  Intl.NumberFormat → ProgressBar компонент
Этап 2:  Работа с датами → heatmap компонент
Этап 3:  Микро-анимации (CSS/Framer Motion)
Этап 4:  Модалки с логикой → conditional mutation flow
Этап 5:  Optimistic updates → SVG/спрайты
Этап 6:  Recharts → data transformation → file download
Этап 7:  Service Workers → Workbox → IndexedDB → offline mutations  ← самый сложный
Этап 8:  tRPC client → shared types
Этап 10: Socket.io-client → WS + query cache
```

---

## Полезные ресурсы

| Тема | Ресурс |
|------|--------|
| TanStack Query | [tkdodo.eu/blog](https://tkdodo.eu/blog/practical-react-query) — лучший блог |
| React Hook Form | [Официальные примеры](https://react-hook-form.com/get-started) |
| Zod | [Документация](https://zod.dev/) |
| Workbox | [Developers Google](https://developer.chrome.com/docs/workbox) |
| tRPC | [trpc.io/docs](https://trpc.io/docs/) |
| PWA | [web.dev/progressive-web-apps](https://web.dev/progressive-web-apps/) |
| Recharts | [recharts.org](https://recharts.org/) |
| shadcn/ui | [ui.shadcn.com](https://ui.shadcn.com/) |
