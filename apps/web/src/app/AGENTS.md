<!-- Parent: ../../AGENTS.md -->
<!-- Generated: 2026-05-30 | Updated: 2026-05-30 -->

# App Router (`src/app`)

## Purpose
Next.js 16 App Router directory. Contains the root layout, global styles, providers, and two route groups: `(app)` for authenticated application pages and `(auth)` for unauthenticated login/register pages. Each route group has its own `layout.tsx` so the two groups share no chrome. Error and loading boundaries are defined at the `(app)` level.

## Key Files
| File | Description |
|------|-------------|
| `layout.tsx` | Root layout: sets `<html lang="uk">`, mounts `ThemeProvider` (next-themes, `data-theme`) and `Providers` (QueryClient + AuthProvider) |
| `providers.tsx` | `'use client'` component that wraps the tree in `QueryClientProvider` and `AuthProvider` |
| `globals.css` | Tailwind v4 `@theme` block with all CSS custom properties: color palette (light/dark via `[data-theme=dark]`), border-radius tokens, spacing, font stacks, and the `t-num` tabular-numbers utility |
| `global-error.tsx` | Next.js global error boundary for unhandled root-level errors |
| `(app)/layout.tsx` | Authenticated shell layout — renders `AppShell` (sidebar + main + AI panel) |
| `(app)/page.tsx` | Dashboard / home page (authenticated) |
| `(app)/loading.tsx` | Suspense fallback for the `(app)` group |
| `(app)/error.tsx` | Error boundary for the `(app)` group |
| `(auth)/layout.tsx` | Minimal centered layout for login and register pages |

## Subdirectories
| Directory | Purpose |
|-----------|---------|
| `(app)/` | Authenticated route group — all pages requiring a logged-in user |
| `(app)/agent/` | Pet character / agent page (`/agent`) |
| `(app)/ai/` | AI assistant panel page (`/ai`) |
| `(app)/budgets/` | Budget list/management page (`/budgets`) |
| `(app)/categories/` | Category management page (`/categories`) |
| `(app)/expenses/` | Expense list (`/expenses`), detail (`/expenses/[id]`), and new-expense form (`/expenses/new`) |
| `(app)/profile/` | User profile page (`/profile`) |
| `(app)/_charts-spike/` | Experimental charting sandbox — prefixed `_` so Next.js excludes it from routing |
| `(auth)/` | Unauthenticated route group |
| `(auth)/login/` | Login page (`/login`) |
| `(auth)/register/` | Registration page (`/register`) |

## For AI Agents

### Working In This Directory
- Route groups `(app)` and `(auth)` use parentheses — they do not appear in the URL path.
- Add new authenticated pages under `(app)/`; they automatically inherit `AppShell` via the group layout.
- Add new auth pages under `(auth)/`; they inherit the centered card layout.
- Every `page.tsx` is a Server Component by default. Add `'use client'` only when the page needs hooks or browser APIs.
- The `_charts-spike/` directory is intentionally excluded from routing (Next.js `_` prefix convention). Do not add routes there; treat it as a scratchpad.
- Dynamic segment `[id]` under `expenses/` follows Next.js file-based routing — `params.id` is available in the page props.
- Global CSS custom properties are defined in `globals.css`; do not add component-level CSS modules — use Tailwind utilities instead.

### Testing Requirements
- `npm run typecheck` from `apps/web/` catches type errors in page components.
- `npm run build` validates that all pages compile and render without errors.
- Manual smoke test: `npm run dev` → navigate to `/`, `/login`, `/expenses`, `/budgets`, `/categories`, `/agent`, `/ai`, `/profile`.

### Common Patterns
- Each route segment exports a default React component as the page.
- Layouts use `children: React.ReactNode` and compose shared shell components from `@/shared/layout/`.
- Loading and error boundaries co-located at the route group level (`loading.tsx`, `error.tsx`).
- Theme is applied via `data-theme` attribute on `<html>`; components read the current theme through CSS custom properties, not JS.

## Dependencies

### Internal
- `@/shared/layout/app-shell` — `AppShell` component used by `(app)/layout.tsx`
- `@/shared/auth/auth-provider` — `AuthProvider` and `useAuth` hook
- `@/shared/api/query-client` — singleton `QueryClient` instance

### External
- `next` — App Router, `Metadata`, layouts, error/loading conventions
- `next-themes` — `ThemeProvider` for dark/light/system switching

<!-- MANUAL: Manually added notes below this line are preserved on regeneration -->
