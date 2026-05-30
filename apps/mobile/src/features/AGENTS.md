<!-- Parent: ../../AGENTS.md -->
<!-- Generated: 2026-05-30 | Updated: 2026-05-30 -->

# features

## Purpose
Feature-scoped modules that encapsulate API data-fetching logic for each domain of the Expense Pet app. Each feature directory contains an `api.ts` file (TanStack Query hooks built on top of the shared HTTP client) and an `index.ts` barrel export. This is a deliberate separation: UI screens live in `app/`, while data-access concerns live here. The pattern keeps feature logic portable and independently testable.

## Key Files
| File | Description |
|------|-------------|
| `agent/api.ts` | `useObservations()` — fetches AI agent observations from `/ai/observations` |
| `agent/index.ts` | Barrel re-export for the agent feature |
| `budgets/api.ts` | `useBudget()` — fetches the current budget from `/budgets/current` |
| `budgets/index.ts` | Barrel re-export for the budgets feature |
| `categories/api.ts` | `useCategories()` — fetches all expense categories from `/categories/all` |
| `categories/index.ts` | Barrel re-export for the categories feature |
| `expenses/api.ts` | `useExpenses()`, `useMonthlySpent()`, `useCreateExpense()` — full CRUD for expenses via `/expenses` |
| `expenses/index.ts` | Barrel re-export for the expenses feature |
| `streaks/api.ts` | `useStreak()` — placeholder hook returning a hardcoded streak count (real API not yet implemented) |
| `streaks/index.ts` | Barrel re-export for the streaks feature |

## Subdirectories
| Directory | Purpose |
|-----------|---------|
| `agent/` | AI agent observations — reads gamification/AI data from the backend |
| `budgets/` | Monthly budget tracking — queries the current active budget |
| `categories/` | Expense categories — provides the category list used in expense forms |
| `expenses/` | Core expense CRUD — list, monthly aggregation, and create mutations |
| `streaks/` | User activity streaks — gamification streak counter (stub implementation) |

## For AI Agents

### Working In This Directory
- Each feature has exactly two files: `api.ts` and `index.ts`. Do not add React components here; UI belongs in `app/` screens.
- Query keys follow the pattern `<feature>Keys.<scope>` as `const` arrays (e.g., `expenseKeys.all`, `expenseKeys.list(params)`). Always define query keys as named constants — do not inline them in hooks.
- Import the `http` client from `@/shared/api/http-client`. Import types from `@expense-pet/shared`.
- When adding a mutation, call `queryClient.invalidateQueries` in `onSuccess` to invalidate the relevant query key family (see `expenses/api.ts` for the pattern).
- The `streaks/api.ts` hook uses a placeholder value — when the real API is available, replace the `queryFn` body with an `http.get()` call.

### Testing Requirements
- Run `npm run typecheck` from `apps/mobile/` to verify type correctness after changes.
- Run `npm run lint` for Biome formatting/lint checks.
- Integration: start the dev server with `expo start` and exercise the relevant screen to verify data fetching.

### Common Patterns
- Query hooks: `useQuery({ queryKey: featureKeys.scope, queryFn: () => http.get<Type>(path), select: ... })`
- Mutation hooks: `useMutation({ mutationFn: ..., onSuccess: () => qc.invalidateQueries(...) })`
- `select` is used to extract the nested data field from API responses (e.g., `data.observations`, `data.budget`)

## Dependencies

### Internal
- `@/shared/api/http-client` — typed HTTP client for all API calls
- `@/shared/api/query-client` — shared `QueryClient` instance (used in mutations via `useQueryClient()`)

### External
- `@tanstack/react-query` ^5.91.0 — `useQuery`, `useMutation`, `useQueryClient`
- `@expense-pet/shared` — TypeScript types for API response shapes (`AiObservation`, `Budget`, `Category`, `ExpensesList`, `CreateExpenseInput`)

<!-- MANUAL: Manually added notes below this line are preserved on regeneration -->
