<!-- Parent: ../../AGENTS.md -->
<!-- Generated: 2026-05-30 | Updated: 2026-05-30 -->

# Web App (`apps/web`)

## Purpose
Next.js 16 web frontend for Expense Pet, running on port 3001. Built with React 19, the App Router, TanStack Query v5 for server state, React Hook Form v7 + Zod v4 for form validation, Zustand v5 for UI state, and Tailwind CSS v4 for styling. The app implements JWT authentication with silent refresh, a three-column shell (sidebar + main content + AI panel), and full CRUD for expenses, budgets, and categories, plus a gamified pet character and an AI assistant panel with SSE streaming.

## Key Files
| File | Description |
|------|-------------|
| `package.json` | Dependencies: next 16, react 19, @tanstack/react-query 5, react-hook-form 7, zod 4, zustand 5, recharts 2, lucide-react, next-themes, clsx, tailwind-merge |
| `next.config.ts` | Minimal Next.js config (no custom rewrites; API proxied via `NEXT_PUBLIC_API_URL`) |
| `tsconfig.json` | Strict TS 5.9, `moduleResolution: bundler`, path alias `@/*` → `./src/*` |
| `src/app/globals.css` | Tailwind v4 `@theme` block defining all CSS custom properties: color palette (light/dark), radius, spacing, font tokens, and a `t-num` utility for tabular numbers |
| `src/app/layout.tsx` | Root layout: wraps children in `ThemeProvider` (next-themes, `data-theme` attribute) then `Providers` |
| `src/app/providers.tsx` | Client component: mounts `QueryClientProvider` and `AuthProvider` |

## Subdirectories
| Directory | Purpose |
|-----------|---------|
| `src/app/` | Next.js App Router — route groups `(app)` and `(auth)`, root layout, providers (see `src/app/AGENTS.md`) |
| `src/features/` | Feature modules: agent, ai, auth, budgets, categories, expenses, user (see `src/features/AGENTS.md`) |
| `src/shared/` | Cross-cutting concerns: API client, auth context, layout shell, UI components, store, formatting utilities (see `src/shared/AGENTS.md`) |

## For AI Agents

### Working In This Directory
- Path alias `@/` resolves to `src/`. Always use it for imports, never relative paths crossing feature or shared boundaries.
- The API base URL is read from `NEXT_PUBLIC_API_URL` (falls back to `/api`). Do not hardcode URLs.
- All components that use browser APIs or hooks must be marked `'use client'`. Server Components are the default.
- Tailwind v4 is configured entirely through `globals.css` `@theme` — do not add a `tailwind.config.*` file.
- Design tokens are CSS custom properties exposed as Tailwind utilities (e.g., `bg-bg`, `text-text-primary`, `rounded-card`).
- Use `clsx` + `tailwind-merge` (via `shared/utils/cn.ts`) for conditional class composition.

### Testing Requirements
- Run `npm run typecheck` from `apps/web/` to verify TypeScript.
- Run `npm run lint` (Biome) for formatting and lint checks; `npm run lint:fix` to auto-fix.
- No automated test suite is present at this phase; verify changes by running `npm run dev` and inspecting the browser.
- Build verification: `npm run build` must complete without errors before any PR.

### Common Patterns
- Feature modules export from a barrel `index.ts`; import features only from their index.
- Shared UI components live in `src/shared/ui/` and are re-exported from `src/shared/ui/index.ts`.
- Conventional commits: `feat:`, `fix:`, `chore:`, `test:`, `docs:`.
- Biome formatting: single quotes, semicolons, 2-space indent, 100-char line width.
- Prefer lookup objects over `if/else` or `switch` for conditional logic (project-wide convention).

## Dependencies

### Internal
- `@expense-pet/shared` — Zod v4 schemas shared with the API backend (single source of truth for validation)

### External
- `next` 16, `react` / `react-dom` 19
- `@tanstack/react-query` 5 — server state and caching
- `react-hook-form` 7 + `@hookform/resolvers` — form state; validated against `@expense-pet/shared` Zod schemas
- `zod` 4 — runtime validation
- `zustand` 5 + `persist` middleware — UI state (sidebar collapse, AI panel visibility)
- `next-themes` — light/dark/system theme via `data-theme` attribute
- `recharts` 2 — charting (used in `_charts-spike` experimental area)
- `lucide-react` — icon set
- `clsx` + `tailwind-merge` — class composition utilities
- `tailwindcss` 4 (dev) — utility-first CSS

<!-- MANUAL: Manually added notes below this line are preserved on regeneration -->
