<!-- Parent: ../AGENTS.md -->
<!-- Generated: 2026-05-30 | Updated: 2026-05-30 -->

# app

## Purpose
Expo Router file-based routing directory for the Expense Pet mobile app. Every file here is a route; directory names in parentheses are route groups that affect layout nesting without contributing path segments. The tree contains three layout levels: a root layout (`_layout.tsx`) that sets up global providers, an authenticated group `(app)/` that enforces auth guards, and an unauthenticated group `(auth)/` for login and registration. All authenticated screens are nested under a tab bar defined in `(app)/(tabs)/`.

## Key Files
| File | Description |
|------|-------------|
| `_layout.tsx` | Root layout — wraps the entire app in `QueryClientProvider` and `AuthProvider`; imports `global.css` for NativeWind; renders a `Stack` with `headerShown: false` |
| `(app)/_layout.tsx` | Auth guard for authenticated routes — shows `FullScreenLoader` while session restores; redirects unauthenticated users to `/(auth)/login` |
| `(app)/(tabs)/_layout.tsx` | Tab bar layout — five tabs (Home, Budget, Add, AI, Profile) using `expo-router` `Tabs`; the "Add" tab renders as a floating action button; tab bar is absolutely positioned 24px from the bottom |
| `(app)/(tabs)/index.tsx` | Home screen — displays recent expenses, monthly summary, streak, and daily task cards; uses `useExpenses`, `useMonthlySpent`, `useStreak` |
| `(app)/(tabs)/budget.tsx` | Budget screen — shows current month budget vs. spent with a progress bar; lists previous months with points earned; uses `useBudget`, `useMonthlySpent` |
| `(app)/(tabs)/add.tsx` | Add Expense screen — form with category chips, amount input, description, and date; uses `useCreateExpense`, `useCategories`; navigates back on success |
| `(app)/(tabs)/ai.tsx` | AI Assistant screen — displays AI agent observations and streams AI responses via SSE; uses `useObservations`, `useSse` |
| `(app)/(tabs)/profile.tsx` | Profile screen — shows user settings rows (name, email, currency), a link to the AI tab, and a logout button; uses `useAuth` |
| `(auth)/_layout.tsx` | Auth guard for unauthenticated routes — redirects already-authenticated users to `/(app)/(tabs)`; renders a `Stack` with login and register screens |
| `(auth)/login.tsx` | Login screen — email/password form validated with `loginSchema` from `@expense-pet/shared`; calls `useAuth().login`; links to register |
| `(auth)/register.tsx` | Register screen — email/password form validated with `registerSchema` from `@expense-pet/shared`; calls `useAuth().register`; links to login |

## Subdirectories
| Directory | Purpose |
|-----------|---------|
| `(app)/` | Authenticated route group — contains the auth guard layout and all post-login screens |
| `(app)/(tabs)/` | Tab-navigated screens for authenticated users: Home, Budget, Add Expense, AI, Profile |
| `(auth)/` | Unauthenticated route group — Login and Register screens with shared `Stack` layout |

## For AI Agents

### Working In This Directory
- Route group directories `(app)` and `(auth)` do not add path segments — `(auth)/login.tsx` is reachable as `/(auth)/login`, and `(app)/(tabs)/index.tsx` as `/(app)/(tabs)`.
- Each `_layout.tsx` in a group wraps all sibling and nested routes in that group. Edit the appropriate layout when adding guards, providers, or shared UI for a route group.
- To add a new authenticated tab: create the screen file under `(app)/(tabs)/`, then register it with `<Tabs.Screen name="..." />` in `(app)/(tabs)/_layout.tsx` and add its entry to the `TABS` lookup object there.
- To add a new authenticated non-tab screen (e.g., a detail page): create the file directly under `(app)/` (not inside `(tabs)/`) and it will be pushed onto the stack by `(app)/_layout.tsx`.
- Forms on auth screens use React Hook Form + Zod resolvers from `@expense-pet/shared` schemas (`loginSchema`, `registerSchema`). Follow the same pattern for any new form screens.
- Navigation between routes uses `router.push(...)` from `expo-router` or the `<Link>` component. Prefer typed href strings matching the actual route paths.

### Testing Requirements
- Run `npm run typecheck` from `apps/mobile/` after adding or modifying route files.
- Run `npm run lint` for Biome checks.
- Test routing behavior with `expo start` — verify auth guards redirect correctly and tab navigation renders expected screens.
- There is no automated test suite for routes yet; behavior is verified by exercising screens on a simulator/device.

### Common Patterns
- Auth screens import `AuthBranding`, `Button`, `KeyboardScrollView`, `StyledTextInput`, and `COLORS` from `@/shared/ui`.
- Data-fetching in tab screens: import feature hooks from `@/features/<name>`, show `FullScreenLoader` while `isLoading`, and use `EmptyState` for zero-data cases.
- The `COLORS` constant (from `@/shared/ui`) is used for dynamic `style` values; static colors use NativeWind `className` props where possible.
- Error handling on form submit: catch `ApiError`, extract `err.message`, and set it via `setError('root', { message })`.

## Dependencies

### Internal
- `@/shared/api/query-client` — `QueryClient` instance mounted in root layout
- `@/shared/auth/auth-provider` — `AuthProvider` context and `useAuth()` hook used in layouts and screens
- `@/shared/ui` — `FullScreenLoader`, `ScreenHeader`, `EmptyState`, `ProgressBar`, `Button`, `AuthBranding`, `KeyboardScrollView`, `StyledTextInput`, `COLORS`, `CategoryIcon`
- `@/features/expenses` — `useExpenses`, `useMonthlySpent`, `useCreateExpense`
- `@/features/budgets` — `useBudget`
- `@/features/categories` — `useCategories`
- `@/features/agent` — `useObservations`
- `@/features/streaks` — `useStreak`
- `@/shared/api/use-sse` — `useSse` for AI streaming in the AI tab

### External
- `expo-router` ~55.0.6 — `Stack`, `Tabs`, `Link`, `Redirect`, `router`
- `expo-status-bar` ~55.0.4 — `StatusBar` in root layout
- `@tanstack/react-query` ^5.91.0 — `QueryClientProvider` in root layout
- `react-hook-form` ^7.71.2, `@hookform/resolvers` ^5.2.2 — form state on auth and add-expense screens
- `@expense-pet/shared` — `loginSchema`, `registerSchema`, `createExpenseSchema`, `LoginInput`, `RegisterInput`, `CreateExpenseInput`
- `react-native-safe-area-context` ^5.7.0 — `useSafeAreaInsets` used in add-expense screen
- `@expo/vector-icons` ^15.0.2 — `Ionicons` tab bar icons

<!-- MANUAL: Manually added notes below this line are preserved on regeneration -->
