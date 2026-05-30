# Expense Pet — Mobile Design Document

> **Статус:** pending approval
> **Платформа:** Mobile (React Native, Expo SDK 55, expo-router, NativeWind 4) — `apps/mobile`
> **Документ для:** Claude Design (генерація UI з опису + Figma-handoff)
> **Дата:** 2026-05-23
> **Скоуп:** Stage 0–10 з whitepaper.md (повне продуктове бачення)
> **Роль платформи:** **PRIMARY** — щоденне використання. Mobile-first продукт. Швидкий ввід витрат, push, AI-діалог, native gestures.

---

## 1. Огляд продукту

**Expense Pet** — гейміфікований трекер витрат з персональним AI-компаньйоном (стилізований кіт), який пам'ятає звички через систему спостережень.

**Унікальна цінність mobile-версії:**
- Швидкий ввід витрат (≤3 sec від unlock до saved) через widget/shortcut/voice
- AI-кіт як «живий персонаж» — floating bubble, haptic-реакції, push з emoji-кнопками
- Native UX: swipe-жести, haptic, actionable push, OCR-скан чека камерою
- Always-with-you: push-нагадування для стріку, reflection, milestone

---

## 2. Продуктові принципи (для дизайну)

| Принцип | Як проявляється в UI |
|---|---|
| **Ввід за секунди** | Quick-add widget, voice-input, OCR. У додатку — фокус на amount-field з unlock, numeric keyboard up. |
| **Живий діалог з петом** | Floating bubble завжди доступний, AI стрімінг слово-за-словом, haptic-pulses на ключові моменти. |
| **Ігровий, але не дитячий** | Гейміфікація через haptic, milestone-анімацію, не через гучні fireworks. |
| **Native-feeling** | Pull-to-refresh, swipe-to-delete, bottom-sheet modal (НЕ web-style). Платформо-specifічні: iOS sf-symbol-feel, Android material-restraint. |
| **Спостереження ніколи не зникають** | Список спостережень доступний в профілі пета; «прокинута» звичка — haptic + сповіщення. |

---

## 3. Brand & Visual Identity

### 3.1 Pet character

**Той самий кіт що і на web** (єдиний бренд):
- Стиль: flat-vector з 2.5D об'ємом, орієнтири Headspace / Finch
- 4 стани: Happy / Neutral / Grumpy / Sleeping
- 6 outfits: Default / Casual / Formal / Sporty / Futuristic / Vintage
- 3 gender presentations: male / female / neutral

**Mobile-only patterns:**
- **Floating bubble:** mini-version (60 px) кота, який «слідує» за користувачем поверх UI, можна перетягнути на край (Facebook chat-head style)
- **Pull-to-refresh state:** кіт «прокидається» — sleeping → neutral з yawn animation
- **Long-press AI bubble:** holds для повного діалогу

### 3.2 Style references

- Cash App + Revolut — fintech baseline (clean cards, large numerals)
- Finch (Tamagotchi-style pet тренер) — pet companion UX
- Duolingo — gamification + character interaction
- iOS Numbers/Calculator — keyboard-up flow для ввода

**Платформо-специфічно:**
- iOS: SF Pro semantics, haptic taptic-engine, native modal sheets
- Android: Material 3 baseline, ripple feedback, edge-to-edge

---

## 4. Design Tokens

> Єдиний token system з web (Section 4 у `design-web.md`). NativeWind v4 mapping → CSS variables → RN StyleSheet.

### 4.1 Color (semantic) — посилання на web

Усі semantic tokens (`--color-bg`, `--color-surface`, `--color-text-*`, `--color-accent`, `--color-success/warning/danger`, `--color-streak`, rarity) — **ідентичні web**. Див. `design-web.md` Section 4.1.

**Mobile-only addition:**
- `--color-tab-bar-bg` = `--color-surface` з backdrop-blur 24
- `--color-status-bar` mapping → translucent + content tint

### 4.2 Typography

- Font: `Inter` (UI) + `Manrope` (display/numerals)
- Cyrillic-ready, expo-font preload
- Scale **той самий що web**, але рекомендовано на mobile зменшити display-xl з 48→40 для compactness:

| Token | Mobile size / line | Web size / line |
|---|---|---|
| `text-display-xl` | 40 / 48 | 48 / 56 |
| `text-display-lg` | 32 / 40 | 36 / 44 |
| `text-display-md` | 24 / 32 | 28 / 36 |
| `text-heading-lg` | 20 / 28 | 22 / 30 |
| `text-heading-md` | 17 / 24 | 18 / 26 |
| `text-body-lg` | 16 / 24 | 16 / 24 |
| `text-body-md` | 15 / 22 | 14 / 22 |
| `text-body-sm` | 13 / 18 | 13 / 20 |
| `text-caption` | 11 / 14 | 11 / 16 |

**i18n preparation:** українська ~15-20% довша за англійську. Button min-width 88 dp, не fix-висота списочних item'ів.

### 4.3 Spacing / radius / shadow

Ідентичні web (8 px grid). Shadow на mobile — нативні (iOS `shadow*` props, Android `elevation`).

### 4.4 Motion

- `duration-fast`: 160 ms
- `duration-medium`: 280 ms
- `duration-slow`: 480 ms (pet state transition)
- `easing-default`: `cubic-bezier(0.4, 0, 0.2, 1)`
- `easing-bounce`: для milestone celebrations

**Reanimated 4** — реальна реалізація (вже в проекті). Усі важливі анімації йдуть через UI-thread.

**Reduced motion:** через `AccessibilityInfo.isReduceMotionEnabled()` → fade-only fallback.

### 4.5 Haptics

| Подія | Haptic type (Expo Haptics) |
|---|---|
| Save expense | `impactAsync(Light)` |
| Daily completed | `impactAsync(Medium)` |
| Stop-screen trigger (велика витрата) | `notificationAsync(Warning)` |
| Streak milestone 7/14/30 | `notificationAsync(Success)` + custom pattern |
| Observation reactivated («стара звичка») | `selectionAsync()` |
| Delete (swipe-to-delete final) | `impactAsync(Heavy)` |
| AI streaming first token | `selectionAsync()` (тонкий tick) |
| Error / network drop | `notificationAsync(Error)` |

---

## 5. Layout & Navigation

### 5.1 App structure

```
(auth)/
  ├── login
  ├── register
  └── onboarding   (4-step wizard)

(app)/(tabs)/
  ├── index        Головна (Dashboard)
  ├── add          Додати витрату (FAB-стиль, центральна tab)
  ├── budget       Бюджет + аналітика
  ├── ai           Pet + спостереження + chat
  └── profile      Профіль / налаштування

(app)/                 (поза tabs, modal-style screens)
  ├── expense/[id]     Деталь витрати
  ├── reflection/[id]  Post-purchase quick check
  ├── shop             Магазин (Stage 5)
  ├── shop/[itemId]    Деталь предмета
  └── inventory        Інвентар
```

**Зміна навігації vs design-brief.md:** з 4 tabs на **5 tabs** (Головна / Додати / Бюджет / AI / Профіль) — окрема AI tab дає прямий доступ до пета без drawer-патерну.

### 5.2 Bottom tab-bar

```
+--------+--------+--------+--------+--------+
|  🏠    |  💰   |  ➕    |  🐱   |  👤   |
| Hauptn.| Budget |  ADD   |  AI   | Prof. |
+--------+--------+--------+--------+--------+
```

- 5 tabs, **центральна Add — підвищена** (FAB-стиль, 64×64 dp, поверх tab-bar)
- Tab-bar з backdrop-blur (iOS), elevated background (Android)
- Active tab: filled icon + accent color + label
- Inactive: outline icon + muted color
- Pet tab показує мініатюру поточного state кота замість emoji

### 5.3 Floating AI bubble (опційний)

- 60 dp circle з мініатюрою кота, поза tab-bar
- Завжди в правому-нижньому куті (можна перетягнути)
- Тап → бот-шит з повним AI dialog
- Long-press → quick-action menu (reset state / chat / customize)
- На `Add expense` screen приховується автоматично
- Анімація: gentle bobbing (~4 sec cycle)
- Pet states reflected тут (Happy = enabled bounce, Sleeping = dim + Z)

**Settings toggle:** користувач може вимкнути floating bubble (для тих, кому avastonenosly). Default: **on**.

### 5.4 Safe area + status bar

- Усі screen респектують safe-area top + bottom (Expo `SafeAreaView`)
- Status bar: `translucent` + content tint реактивно з theme
- Bottom safe area гарантована під tab-bar

---

## 6. Component Library

### 6.1 Атомарні (mapping до web)

| Web component | Mobile equivalent | Notes |
|---|---|---|
| Button | `Pressable` + styled view | Haptic on press (Light). Loading = spinner. Sizes sm 36 / md 44 / lg 52 dp. Min touch-target 44×44 dp. |
| IconButton | `Pressable` round | 44×44 dp min |
| Input | `TextInput` styled | InputAccessoryView (iOS) для numeric keyboard з «Готово» |
| Select | `BottomSheet` (Gorhom) | НЕ dropdown — bottom-sheet з options |
| Checkbox / Radio | Custom з Reanimated | 28×28 dp |
| Switch | Native `Switch` | Platform-specific look (iOS/Android) |
| Badge | View з text | — |
| Tag | Pressable pill | Removable з swipe-left |
| Avatar | Image + fallback | Pet variant — animated component |
| Tooltip | `Toast`-style (lightweight) | Hover не існує на mobile, замість — long-press hint |
| Popover | `BottomSheet` (snapPoints) | Native pattern |
| Modal | `Modal` + animated | Bottom-sheet style, swipe-down to dismiss |
| Drawer | `BottomSheet` повноекранний | Лівий drawer не використовується — natively bottom |
| Toast | `react-native-toast-message` | Top-anchor з safe-area |
| Skeleton | Animated.View з shimmer | Reanimated |

### 6.2 Domain-specific (mobile-flavored)

| Компонент | Mobile-flavor |
|---|---|
| **CategoryIcon** | Той самий 7-set, sf-symbol-feel розмір 24/32/56 dp |
| **CategoryPicker** | **Horizontal scroll з snap** або grid 4×2 на add screen. Кожна icon — Pressable з selected state |
| **AmountInput** | Огромне поле (`text-display-xl`), numeric keyboard auto-focus, currency-pill справа |
| **CurrencyPicker** | Pill-row 3 опції (UAH/USD/EUR), tap-to-toggle |
| **BudgetProgressBar** | Horizontal bar з animated width (Reanimated) на change. 3 кольори (green/yellow/red), плавний crossfade |
| **StreakCounter** | Іконка вогню + число. На milestone-eve — pulsing glow |
| **DailyTaskCard** | Compact card з checkmark animation при completion |
| **AICommentBubble** | Streaming text з cursor-blink, haptic на перший токен, observation-badge slot |
| **PetAvatar** | Animated через Reanimated (breath + state morph). Tap → bottom-sheet chat |
| **FloatingAIBubble** | Reanimated draggable, snap-to-edge, persistent overlay |
| **ObservationTag** | Compact pill з weight-opacity |
| **PieChartMini** | Simplified pie (lighter library — Victory Native чи react-native-svg-charts). Max 7 segments. |
| **PieChartFull** | Full з drill-down on tap (Stage 6) |
| **EmptyState** | Ілюстрація + text + CTA. Pet variants. |
| **MilestoneSheet** | Full-screen modal з confetti (Lottie або native) + Reanimated |
| **VoiceRecordButton** | Microphone з pulsing ring during recording. Hold-to-talk pattern. |
| **OCRScanButton** | Camera icon з overlay при scan |

### 6.3 Mobile-specific компоненти

| Компонент | Призначення |
|---|---|
| **SwipeableRow** | Swipe-left → delete, swipe-right → edit. Threshold з haptic |
| **PullToRefreshContainer** | Pull-down з pet «прокидається» animation |
| **BottomSheetModal** | Gorhom bottom-sheet wrapper, з snapPoints і backdrop |
| **NumericKeyboardAccessory** | InputAccessoryView (iOS) з «Готово» |
| **QuickAddSheet** | Mini-form (amount + category) як bottom-sheet (50% height) для швидкого вводу |

---

## 7. Screen Specifications

### 7.1 Login (`(auth)/login`)

- Logo center, ~120 dp from top
- Email + password fields (16 dp side padding)
- «Запам'ятати мене» switch
- Primary button «Увійти» (full-width)
- Link «Зареєструватися» нижче
- Error: inline під полем + haptic Error на failed login

### 7.2 Register (`(auth)/register`)

- Аналогічно login, додатково confirm password + terms checkbox
- Password strength meter (4 sigment progress) під password field
- Validation realtime з Zod
- Після register → `(auth)/onboarding`

### 7.3 Onboarding (`(auth)/onboarding`)

**4 steps з horizontal swipe transition + dot indicator зверху.**

**Step 1 — Welcome:**
- Pet (Happy state, Default outfit) центрально велика, ~240 dp
- Заголовок: «Привіт! Я твій кіт-фінансист»
- 2 рядки опису
- CTA «Почати» (bottom, повна ширина з safe-area margin)

**Step 2 — Pet customization:**
- Pet preview зверху (~200 dp), reflects choices realtime
- Tabs: Ім'я / Характер / Гендер / Outfit
  - Ім'я: TextInput з default «Кіт»
  - Характер: 4 radio-cards вертикально, з example AI-коментарем
  - Гендер: 3 horizontal pills
  - Outfit: 6 grid 3×2, tap → animation pet переодягається
- CTA «Далі»

**Step 3 — Budget:**
- Currency pill-row
- AmountInput (велике поле, auto-focus, numeric keyboard up)
- Suggestion chips: 5K/10K/15K/20K (UAH)
- CTA «Далі»

**Step 4 — First expense (optional):**
- Mini-форма (amount + category)
- CTA «Зберегти» → анімація + AI-коментар стрімінгом
- «Зроблю пізніше» link → skip
- На finish: redirect до Dashboard з pet bouncing to AI tab

### 7.4 Dashboard (`(tabs)/index`)

**Layout (vertical scroll, безкінечний):**

1. **Top:** Greeting bar з ім'ям + streak badge праворуч
2. **Pet card:** великий блок (~360 dp висота):
   - PetAvatar центрально
   - Поточний state (текст під)
   - Tap → AI tab + chat focus
3. **Budget card:** BudgetProgressBar + сума витрачено / ліміт + дні до кінця місяця
4. **Stats row (horizontal scroll):** 3 cards
   - Баланс очок
   - Активні дні
   - Дейлік сьогодні (DailyTaskCard inline)
5. **Last expenses (5):** Compact list з CategoryIcon + amount + AI-коментар (1 рядок)
   - Tap → expense detail
   - **Swipe left** → delete (з confirm)
6. **Quick actions:** Row з 3 chips: «➕ Витрата», «📷 Чек», «🎤 Голос»

**Pull-to-refresh:** pet «прокидається» animation + refetch data

### 7.5 Add expense (`(tabs)/add`)

**FAB-стиль modal sheet (full-screen):**

1. **Header:** Cancel ←, заголовок «Нова витрата», auto-save indicator
2. **AmountInput** auto-focused, numeric keyboard up
3. **CategoryPicker** horizontal scroll snap (7 options)
4. **Description** (collapsible — «+ опис» кнопка показує textarea)
5. **Date picker** (default Сьогодні, tap → bottom-sheet calendar)
6. **Voice input button** (top-right): hold-to-talk → AI парсить → fills form
7. **OCR scan button** (top-right): tap → camera → OCR → fills form
8. CTA «Додати» (sticky bottom, full width, haptic Light on press)

**Stop-screen для великих витрат:**
- Перед save — animated overlay
- Pet у Grumpy state центрально
- Велика цифра «X% бюджету»
- «Це Y грн з місячного ліміту. Заплановано?»
- 2 кнопки: «Все одно додати» / «Відкласти на 24h»
- Haptic Warning на показ

**Після save:**
- Haptic Light
- Анімація flying-money від форми до tabBar (budget tab pulses)
- Auto-close modal → redirect dashboard
- AI streaming bubble з'являється (toast-style top, потім pinned to AI bubble)
- Pet state може змінитись

### 7.6 Voice input flow

- Mic button → press-and-hold:
  - Pulsing ring animation
  - Live waveform (Reanimated)
  - Status text: «Слухаю...»
- Release → STT (Apple/Google) → text appears
- AI parser (backend) → extracts amount/category/description
- Auto-fills form, user verifies
- Confirm → save

**Error states:**
- Permission denied: friendly empty state з link до Settings
- No speech detected: «Не почув. Спробуй ще раз»
- Parser failed: «Не зрозумів. Введи вручну»

### 7.7 OCR scan flow

- Camera button → fullscreen camera з overlay grid
- Capture → preview з detected fields highlighted
- Edit fields manually if needed
- Confirm → save

**Edge cases:**
- Permission denied → fallback до manual
- Blurry image → toast «Сфоткай ще раз»
- Multi-receipt → не підтримуємо в MVP (показуємо тільки 1)

### 7.8 Quick-add widget (iOS/Android)

**iOS Lock Screen Widget:**
- Small size (2×2 cells)
- Pet mini + balance очок
- Tap → opens app to add-screen

**Medium widget:**
- Pet + balance + streak + «➕ Quick add» button
- Tap «➕» → deep-link до `/add` (через intent/URL scheme)

**Android Quick Tile (Settings panel):**
- Single-tile «Додати витрату»
- Tap → opens app

**iOS Shortcuts:**
- Shortcut «Log expense» з parameters (amount, category)
- Sirikit integration: «Hey Siri, log expense 50 грн на каву»

### 7.9 Expense detail (`(app)/expense/[id]`)

- Bottom-sheet modal style (можна swipe-down to dismiss)
- Hero amount + currency + CategoryIcon
- Description, date, time
- AI-коментар повний
- Observations triggered (list з badges)
- Reflection block (якщо не запитували — 3 emoji buttons inline)
- Actions: Edit (icon button top-right), Delete (destructive, з confirm bottom-sheet)

### 7.10 Budget (`(tabs)/budget`)

- **Top section:** Current month card з progress bar + цифри
- **End-of-month projection** мала card («При поточному темпі — Z грн»)
- **Multiplier breakdown** (collapsible): SpendMultiplier + HonestyMultiplier
- **Quick-analytics:** mini PieChart за поточний місяць (clickable → full analytics)
- **MoM-trend:** mini line chart за 6 місяців
- **Top-3 categories** з sum
- **Past months list:** horizontal scroll cards з summary
  - Tap card → detail screen

### 7.11 Budget detail (`(app)/budget/[month]`)

Modal-style:
- Header з місяцем + nav prev/next (swipe horizontal на iOS-feel)
- Summary card
- Multiplier breakdown повний
- PieChart категорій
- Top expenses (3) + best/worst days
- Reflections summary 😊/😐/😞

### 7.12 Analytics (mobile — спрощена)

**На `/budget` через CTA «Детальна аналітика»:**
- Tabs scrolling: Огляд / Категорії / Regret
- **Огляд:** stats row + pie + line
- **Категорії:** PieChart fullscreen + drilldown (tap segment → category detail з top expenses)
- **Regret:** Compact heatmap (категорія × останні 6 міс). Тап на cell → detail
- Менш функцій ніж web — для повного експорту/MoM-річного дашборду спрямувати до web companion (banner «Більше на app.expense-pet.com»)

### 7.13 AI tab (`(tabs)/ai`)

**Сторінка-hub для пета:**

1. **Pet hero (top, ~280 dp):** велика анімована PetAvatar, ім'я, характер
2. **State + mood:** «Зараз: Happy 😊», timestamp last update
3. **Chat thread:** scrollable list AI-коментарів (newest top), реверсний chrono
   - Кожен item: expense thumbnail + amount + AI-comment + time
   - Observation badge якщо relevant
4. **Chat input** (sticky bottom з safe-area):
   - TextInput + voice button + send
   - «Запитай у кота...»
   - При send → backend → streaming response в thread
5. **Quick-actions row (above input):**
   - 3 chips: «Як я цього місяця?» / «Які звички?» / «Дай пораду»

### 7.14 Pet customization (`(tabs)/ai` → tap pet)

Bottom-sheet з tabs:
- **Ім'я:** TextInput inline edit
- **Характер:** 4 cards з sample коментарів
- **Гендер:** 3 pills
- **Outfit:** 6 grid + link «Більше у магазині»

### 7.15 Observations (`(tabs)/ai` → «Спостереження →»)

- Header з search + filter (всі / активні / сплячі / прокинулись)
- List of ObservationTag з вагою-opacity
- Empty state з pet hint
- Tap observation → bottom-sheet з detail (last triggered, related expenses)

### 7.16 Profile (`(tabs)/profile`)

Sections:
1. **Аккаунт:** аватар, ім'я, email, edit
2. **Налаштування:**
   - Currency
   - Reflection threshold (slider, default 15%)
   - Language: uk / en
   - Theme: light / dark / system
3. **Сповіщення:**
   - Daily reminder (toggle + time picker)
   - Post-purchase reflection (toggle)
   - Streak warnings (toggle)
   - Milestone notifications (toggle)
4. **Floating AI bubble:** toggle on/off
5. **Дані:**
   - Export (відкриває web для CSV)
   - Reset pet memory (destructive, потребує confirmation typing)
6. **Безпека:** change password, sessions
7. **Підтримка:** допомога, feedback, версія
8. **Sign out** (destructive)

### 7.17 Reflection (`(app)/reflection/[id]`)

- Bottom-sheet, не fullscreen
- Hero: expense card (сума + категорія + дата)
- Питання: «Як ти оцінюєш цю покупку зараз?»
- 3 емодзі-кнопки (large 80×80 dp): 😊 / 😐 / 😞
- Tap → haptic Selection + animation save + pet-реакція + auto-dismiss

**Push-actionable version:**
- Push з 3 кнопками (iOS notification actions)
- Tap кнопку прямо з push → response saved, не відкривається app

### 7.18 Shop (`(app)/shop`) — Stage 5, мінімум placeholders

- Header: «Магазин» + balance очок
- Horizontal filter chips: всі / скіни / фони / звуки / rarity
- Grid 2-cols cards: preview + rarity badge + ціна
- Tap → detail
- «Premium UX» (drag-and-drop, 360° preview) — **web-only deep**. На mobile тільки base buy.

### 7.19 Inventory (`(app)/inventory`)

- Tabs: Скіни / Фони / Звуки
- Grid 2-cols owned items
- Tap → preview на петові
- «Вдягти» CTA
- Empty state → link до Shop

---

## 8. Глибокі UX-патерни

### 8.1 AI streaming (mobile)

**Locations:**
1. **After expense save:** Toast top + auto-pin to floating bubble (якщо ввімкнено) або to AI tab badge
2. **In AI chat thread:** streaming text з cursor blink
3. **In Floating bubble:** mini-preview перших 5-10 слів, full text у sheet

**Behavior:**
- Перший token ~300-500 мс — **haptic Selection** на нього (тонкий tick)
- Кожен chunk через SSE → fade-in нової частини
- Pet state может trigger зміну посередині streaming
- Done → final haptic + timestamp

**Network issues:**
- Drop → toast «Підключення втрачено. Reconnecting...»
- Reconnect з offset
- Cannot recover → comment marked «Не вдалось завантажити, retry?»

### 8.2 Pet state transitions

Той самий що web (Section 9.2 у design-web.md). Mobile-only:
- State change → haptic Light
- Floating bubble (якщо on) візуалізує state realtime
- Idle loop: breath ~6 sec cycle, tail wag rare ~12 sec

### 8.3 Gamification celebrations

**Milestone 7/14/30 streak:**
- Full-screen takeover modal
- Lottie confetti (subtle, ~2 sec)
- Pet jumps (Reanimated spring)
- Bonus очки counter з bounce-in
- Haptic Success + custom pattern
- CTA «Продовжуй»

**End-of-month points:**
- На 1-е число при першому open → full-screen breakdown
- Sequential reveal (як web), але з haptic-pulse на кожен значущий момент:
  - Show витрачено: Light
  - Show SpendMultiplier: Light
  - Show HonestyMultiplier: Light
  - Show зароблено очок: Medium
  - Final number reveal: Success notification
- CTA «Зайти в магазин» / «Готово»

### 8.4 Reflection system (push-driven)

**Pre-purchase (in-app):**
- Stop-screen modal на add (Section 7.5)

**Post-purchase (push-actionable):**
- Push з 3 кнопками (iOS UNNotificationActions, Android quick-reply):
  - 😊 Задоволений
  - 😐 Нейтрально
  - 😞 Шкодую
- Tap кнопку → background save, не відкриває app
- Notification замінюється на «Дякую за відповідь!» (Apple-style follow-up)
- Якщо tap-on-body (без action) → app open → reflection screen (Section 7.17)

**Якщо ignore:**
- Push повторюється через 24h (max 3 рази)
- Після — мовчки додається в `/reflections` inbox (без push)

### 8.5 Observation reactivation («стара звичка прокинулася»)

- Коли експенс активує спостереження з low weight:
  1. **Toast** з'являється: «🔄 Стара звичка прокинулась: [тег]»
  2. Haptic Selection
  3. AI коментар спеціально це згадує: «О, повернувся до кави?»
  4. Floating bubble animation pulse 1 sec

### 8.6 Swipe gestures

- **Expense item swipe left:** edge → trash icon з progressive expand → threshold (60% width) + haptic Heavy → delete + confirm undo toast (5 sec)
- **Expense item swipe right:** edge → edit icon → open edit
- **Bottom-sheet swipe down:** standard dismiss
- **Onboarding swipe:** horizontal between steps

### 8.7 Pull-to-refresh

- Pull down on dashboard → pet «прокидається» animation (sleeping → neutral + yawn)
- Custom indicator (Reanimated)
- Refetch happens silently, indicator стискається коли done
- Haptic Light on release

### 8.8 Empty states

| Екран | Pet illustration | Текст |
|---|---|---|
| Expenses list (новий user) | Sleeping cat + порожня миска | «Поки що порожньо. Додай першу витрату ✨» |
| Observations | Cat з лупою | «Ще не знаю твоїх звичок. Логуй частіше!» |
| Inventory | Cat сидить на порожній коробці | «Купи перший скін у магазині» |
| Reflections | Happy cat | «Усі рефлексії закриті. Прекрасно!» |
| Analytics (нет даних) | Cat дивиться на пустий графік | «Більше витрат — повніша аналітика» |

---

## 9. Push & Notifications

### 9.1 Типи push

| Тип | Trigger | Actionable? | Frequency |
|---|---|---|---|
| **Daily reminder** | Якщо не залогував витрати до 20:00 | Так («Швидко додати» action) | Max 1/day |
| **Post-purchase reflection** | 3 days after large expense | Так (3 emoji actions) | Per expense, max 3 retries |
| **Streak warning** | 22:00 і дейлік не виконаний | Так («Виконати») | 1/day |
| **Milestone earned** | 7/14/30 streak досягнуто | Ні (просто celebration) | Per milestone |
| **Old habit reactivation** | Observation activated | Ні | Throttled max 1/day |
| **Monthly summary** | 1st of month at 09:00 | Ні | 1/month |
| **Pet sleeping warning** | Не заходив 3 дні | Ні | Once per absence |

### 9.2 Permission flow

- При first launch: НЕ просимо одразу push
- Після onboarding + першої витрати → soft-ask (`OnboardingPushAsk`) з контекстом «Хочеш сповіщення?»
- Якщо так → native iOS/Android prompt
- Якщо deny → save preference, не питати знову (offer тільки на /profile)

### 9.3 Settings (`/profile`)

Кожен тип push — окремий toggle. Default: усі on (Daily, Reflection, Streak, Milestone).

---

## 10. Platform-Specific Patterns

### 10.1 iOS

- **Sheet style:** native modal sheet (`UISheetPresentationController` через Expo router)
- **Haptics:** UIImpactFeedbackGenerator через Expo Haptics
- **Status bar:** translucent + dynamic tint
- **Numeric keyboard:** `decimal-pad` з InputAccessoryView (Готово button)
- **Sirikit:** integration для voice log
- **Lockscreen widgets:** WidgetKit (через Expo 55 EAS Build з custom widget extension — Stage 7+)
- **Live Activities:** for active streak (Stage 10)
- **Dynamic Island:** pet floating state (Stage 10)

### 10.2 Android

- **Material 3:** baseline для colors, elevation (mapping з tokens)
- **Edge-to-edge:** translucent navigation + status bar
- **Quick Tile:** Stage 7+
- **Notification actions:** native чотири inline buttons supported
- **Predictive back:** Android 14+ predictive-back gesture (через React Navigation v7)
- **Material You:** опціонально — взяти системний accent (Stage 10)

---

## 11. Accessibility

- **VoiceOver / TalkBack:** аll interactive елементи мають `accessibilityLabel` + `accessibilityRole`
- **Pet alt-text:** dynamic «Кіт у стані [state] у [outfit]»
- **AI streaming:** `accessibilityLiveRegion="polite"` на кожен chunk → читач озвучує
- **Reduced motion:** через `AccessibilityInfo.isReduceMotionEnabled()` → fade-only
- **Touch targets:** мінімум 44×44 dp (iOS HIG), 48×48 dp (Android)
- **Color-blind:** budget states + іконки (не лише колір)
- **Dynamic Type:** iOS — respect user font scale до 200%, перевірити що layout не ламається
- **Voice Control (iOS):** усі кнопки мають читабельні labels

---

## 12. Performance Guidelines

- **Pet animations:** Reanimated worklets, ніколи на JS-thread
- **List rendering:** FlashList (Shopify) для довгих списків
- **Image assets:** WebP для outfits/illustrations
- **Code-splitting:** lazy-load Shop, Analytics, Settings
- **Cold start:** target <1.5 sec на mid-range Android
- **AI streaming:** SSE через `react-native-event-source` або `EventSource` polyfill

---

## 13. Future roadmap deferral

| Feature | Stage | Mobile-specific UX-notes |
|---|---|---|
| Push (full set) | 7 | Daily/streak/reflection/milestone — описано в Section 9 |
| Live pet reactions | 10 | iOS Live Activities + Dynamic Island; Android — persistent notification |
| Shared goals | 10 | Окремий tab? Або у Profile? Вирішити в Stage 10 |
| Multidevice sync | 10 | WebSocket для realtime cross-device |
| Apple Watch / Wear OS | Future | Standalone quick-add complication |

---

## 14. Deliverables для дизайнера

**Phase 1 — Foundations (shared з web):**
- Figma file з shared tokens
- Pet character master component (state × outfit × gender)
- Спільні domain components

**Phase 2 — Mobile-specific:**
- Mobile-flavored компоненти (BottomSheet, FloatingBubble, NumericInput, SwipeableRow)
- iOS + Android variants там, де відрізняються
- Haptic-annotated спецификації (markup of haptic-trigger points)

**Phase 3 — Screens:**
- 19 mobile екранів у двох темах
- Both platforms (iOS-стиль + Material 3 hint там, де відрізняються)
- Onboarding + add-flow + reflection-flow як окремі prototype-flows

**Phase 4 — Прототипи:**
- Interactive Figma prototype: login → onboarding → first expense → AI streaming → dashboard
- Show: voice-input, OCR-scan, milestone-celebration, swipe-to-delete
- Highlight pet state transitions

**Phase 5 — Widgets (Stage 7+):**
- iOS lock-screen widget mockups (small + medium)
- Android Quick Tile mockup
- Notification mockups (push + actionable)

---

## 15. Open questions для дизайнера

1. **Pet illustration handover:** як отримати анімаційні assets? Lottie файли чи Reanimated коди? (Lottie кращий для cross-platform parity)
2. **Voice UI mockups:** треба показати feedback-stages (listening → processing → confirmed) візуально
3. **OCR overlay** — як виглядає detected-fields highlight на photo? (типовий pattern — bounding boxes з color tint)
4. **iOS vs Android divergence** — наскільки сильно? (рекомендую єдиний дизайн з platform-aware-tweaks, не два повних set)
5. **Floating bubble** — fixing position behavior — snap-to-edge після release чи free-position?
6. **Dark theme через системний** vs in-app toggle — yes/no manual override?

---

## 16. Acceptance criteria для документа

- [ ] 19 mobile-екранів специфіковано з layout, content, states, gestures
- [ ] Haptic-points позначено для всіх ключових інтеракцій
- [ ] Push-сценарії описано окремо (Section 9)
- [ ] Platform-specific patterns (iOS / Android) розрізнено
- [ ] Voice + OCR + Widget flows покрито
- [ ] Floating AI bubble — повне поведінкове опис
- [ ] Mobile-flavored компоненти (BottomSheet, Swipeable, тощо) у списку
- [ ] Tokens мають mobile-overrides де потрібно (typography scale)
- [ ] Accessibility — VoiceOver + TalkBack + Reduced Motion покрито
- [ ] Performance guidelines відображають Reanimated/Expo realities

---

## Changelog

- **2026-05-23** — Initial draft. Скоуп Maximum (Stage 0-10). Pet: кіт. Mova UI: укр з i18n-prep. Theme: light + dark.
- Bottom-tabs: **5 tabs** (Home / Budget / Add / AI / Profile) — змінено з 4 (як у design-brief.md) для прямого доступу до AI tab без drawer.
- Floating AI bubble — опціональний, default on.
