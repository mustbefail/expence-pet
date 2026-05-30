<!-- Parent: ../../AGENTS.md -->
<!-- Generated: 2026-05-30 | Updated: 2026-05-30 -->

# Shared (`src/shared`)

## Purpose
Cross-cutting infrastructure used by two or more features or by the app shell. Contains the HTTP client and TanStack Query setup, JWT auth context, the three-column app shell layout components, atomic UI primitives, a Zustand UI store, category configuration, and formatting utilities. Nothing here is domain-specific — domain logic belongs in `src/features/`.

## Subdirectories
| Directory | Purpose |
|-----------|---------|
| `api/` | HTTP client with JWT Bearer + silent refresh, TanStack QueryClient singleton, SSE hook, and ApiError class |
| `auth/` | `AuthProvider` React context and `useAuth` hook (login, register, logout, token lifecycle) |
| `category/` | Static category configuration (icons, labels, color mappings) used across features |
| `format/` | Formatting utilities — currency formatting with locale support; includes `__tests__/` |
| `layout/` | App shell components: `AppShell`, `Sidebar`, sidebar sub-components, AI panel slot, nav config |
| `store/` | Zustand UI store (`useUiStore`) — sidebar collapsed state and AI panel visibility, persisted to `localStorage` |
| `ui/` | Atomic UI component library: buttons, inputs, cards, dialogs, badges, form fields, and domain-specific display components |
| `utils/` | General utility functions (`cn` for class composition) |

## Key Files
| File | Description |
|------|-------------|
| `api/http-client.ts` | `http` object (`get`, `post`, `put`, `patch`, `del`). Attaches `Authorization: Bearer` header, handles 401 by executing a single in-flight token refresh then retrying, throws `ApiError` on non-OK responses. Base URL from `NEXT_PUBLIC_API_URL` env var. |
| `api/api-error.ts` | `ApiError` class extending `Error` with `status`, `message`, and optional `details` |
| `api/query-client.ts` | Singleton `QueryClient` instance shared across the app via `providers.tsx` |
| `api/use-sse.ts` | React hook that opens a native `EventSource` connection and streams events to a callback; used by the AI streaming feature |
| `auth/auth-provider.tsx` | `AuthProvider` component: calls `/auth/refresh` on mount for silent login, exposes `isAuthenticated`, `isLoading`, `login`, `register`, `logout`. `useAuth()` hook asserts context is present. |
| `category/category-config.ts` | Static map of category slugs to display label, icon, and color |
| `category/index.ts` | Barrel re-export for category config |
| `format/currency.ts` | Currency formatting functions using `Intl.NumberFormat` |
| `format/index.ts` | Barrel re-export for format utilities |
| `layout/app-shell.tsx` | Three-column CSS grid layout (240px sidebar + fluid main + 360px AI panel). AI panel column animates to 0px when hidden. Reads `aiPanelVisible` from `useUiStore`. |
| `layout/sidebar.tsx` | Left sidebar with logo, navigation sections, and user pill |
| `layout/sidebar-nav-item.tsx` | Individual nav link item with active state styling |
| `layout/sidebar-nav-section.tsx` | Grouped section of nav items with an optional heading |
| `layout/sidebar-logo.tsx` | Logo / brand mark in the sidebar header |
| `layout/sidebar-user-pill.tsx` | User avatar + name + email pill at the bottom of the sidebar |
| `layout/ai-panel-slot.tsx` | Slot component that renders the AI feature panel in the right column |
| `layout/nav-config.ts` | Static array defining sidebar navigation items (labels, hrefs, icons) |
| `store/ui-store.ts` | `useUiStore` — Zustand store with `persist` middleware. State: `sidebarCollapsed`, `aiPanelVisible`. Persisted to `localStorage` key `expense-pet-ui`. |
| `ui/index.ts` | Barrel re-export of all atomic UI components |
| `ui/button.tsx` | Button component with variant and size props |
| `ui/input.tsx` | Styled input element |
| `ui/select.tsx` | Styled select element |
| `ui/form-field.tsx` | Label + input wrapper with error message display for React Hook Form |
| `ui/card.tsx` | Surface card container |
| `ui/dialog.tsx` | Modal dialog with overlay |
| `ui/badge.tsx` | Status/tag badge with color variants |
| `ui/spinner.tsx` | Loading spinner |
| `ui/empty-state.tsx` | Empty list / zero-data placeholder |
| `ui/page-header.tsx` | Consistent page title + subtitle header |
| `ui/stat-card.tsx` | Metric display card (label + value) |
| `ui/progress-bar.tsx` | Horizontal progress bar |
| `ui/threshold-bar.tsx` | Progress bar variant that changes color when a threshold is exceeded |
| `ui/weighted-dots.tsx` | Visual dot-weight indicator (gamification display) |
| `ui/flame-counter.tsx` | Streak flame counter display (gamification) |
| `ui/toggle-switch.tsx` | Boolean toggle / switch control |
| `ui/theme-toggle.tsx` | Light/dark/system theme toggle button using `next-themes` |
| `ui/icons.tsx` | Re-exports of `lucide-react` icons used throughout the app (single import surface) |
| `ui/category-icon.tsx` | Renders the correct icon for a given category slug using `category-config` |
| `utils/cn.ts` | `cn(...classes)` utility composing `clsx` and `tailwind-merge` |

## For AI Agents

### Working In This Directory
- `http-client.ts` is the only place `fetch` is called. All features use the `http` object — never call `fetch` directly elsewhere.
- The token refresh is coordinated by a single `inFlightRefresh` promise; do not add additional retry logic in features.
- `AuthProvider` stores the access token in a `useRef` (not in state) and pushes it to `http-client` via `setAccessToken`. The refresh token travels as an `HttpOnly` cookie.
- `useUiStore` state is persisted across page reloads. When adding new persisted UI state, add it to the existing `UiState` type in `ui-store.ts`.
- All atomic UI components must be framework-agnostic (no feature imports). They may import from `utils/cn` and `lucide-react` only.
- `layout/` components are `'use client'` because they read from `useUiStore` and render interactive navigation.

### Testing Requirements
- `format/__tests__/` contains unit tests for formatting utilities — run with the project test command.
- `npm run typecheck` validates all shared TypeScript.
- `npm run lint` enforces Biome rules across shared code.
- Manual: verify `AppShell` three-column grid and AI panel toggle by running `npm run dev` and toggling the panel.

### Common Patterns
- Components use `cn()` from `@/shared/utils/cn` for all conditional Tailwind class composition.
- Design tokens are referenced as Tailwind utilities derived from CSS custom properties in `globals.css` (e.g., `bg-surface`, `text-text-secondary`, `rounded-card`).
- UI components accept a `className` prop and merge it with `cn()` to allow callsite overrides.
- `api/` modules are plain TypeScript (no React); they can be imported in both Server and Client Components.

## Dependencies

### Internal
- `@expense-pet/shared` — Zod schemas (used in auth-related type alignment)

### External
- `@tanstack/react-query` — `QueryClient` setup in `api/query-client.ts`
- `zustand` + `zustand/middleware` (`persist`) — UI store
- `next-themes` — theme toggle in `ui/theme-toggle.tsx`
- `lucide-react` — icons in `ui/icons.tsx` and `ui/category-icon.tsx`
- `clsx` + `tailwind-merge` — class composition in `utils/cn.ts`

<!-- MANUAL: Manually added notes below this line are preserved on regeneration -->
