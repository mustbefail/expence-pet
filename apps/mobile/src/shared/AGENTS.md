<!-- Parent: ../../AGENTS.md -->
<!-- Generated: 2026-05-30 | Updated: 2026-05-30 -->

# shared

## Purpose
Cross-cutting infrastructure shared across all features and screens of the mobile app. Organized into three subdirectories: `api/` (HTTP client, TanStack Query setup, SSE streaming, error types), `auth/` (JWT auth context with secure token storage and auto-refresh), and `ui/` (reusable React Native components styled with NativeWind). Nothing in this directory is feature-specific — it is consumed by both `src/features/` modules and `app/` route screens.

## Key Files
| File | Description |
|------|-------------|
| `api/http-client.ts` | Typed fetch wrapper with Bearer token injection, automatic 401 → token-refresh retry, and `GET/POST/PUT/PATCH/DELETE` methods |
| `api/api-error.ts` | `ApiError` class extending `Error` with `status`, `message`, and optional `errors` field |
| `api/get-api-url.ts` | Resolves the backend `API_URL` from Expo Constants (environment-aware) |
| `api/query-client.ts` | Singleton `QueryClient` with `retry: 1` and `staleTime: 30_000` ms defaults |
| `api/use-sse.ts` | `useSse(path, accessToken, options)` hook — streams SSE responses token-by-token, exposes `text`, `isLoading`, `start()`, `stop()` |
| `auth/auth-provider.tsx` | `AuthProvider` React context — manages JWT access/refresh tokens, exposes `login`, `register`, `logout`, `isAuthenticated`, `isLoading`; restores session on mount |
| `auth/secure-storage.ts` | Thin wrapper around `expo-secure-store` for persisting the refresh token |
| `ui/index.ts` | Barrel export for all shared UI components and the `COLORS` constant |
| `ui/colors.ts` | Central `COLORS` object (design tokens) used for dynamic styles that cannot be expressed as static Tailwind classes |
| `ui/button.tsx` | Primary/secondary button component |
| `ui/card.tsx` | Surface card container |
| `ui/text-input.tsx` | Styled text input with NativeWind |
| `ui/form-field.tsx` | Form field wrapper integrating label, input, and validation error display |
| `ui/screen-header.tsx` | Reusable screen header component |
| `ui/empty-state.tsx` | Empty list / zero-data state component |
| `ui/full-screen-loader.tsx` | Full-screen loading indicator shown during auth session restore |
| `ui/progress-bar.tsx` | Animated progress bar (used in budget screen) |
| `ui/category-icon.tsx` | Icon component for expense category display |
| `ui/keyboard-scroll-view.tsx` | ScrollView that adjusts for the software keyboard |
| `ui/auth-branding.tsx` | Logo/branding block used on auth screens |
| `ui/auth-footer-link.tsx` | Navigation link component for auth screen footers (e.g., "Don't have an account?") |

## Subdirectories
| Directory | Purpose |
|-----------|---------|
| `api/` | HTTP client, error class, API URL resolver, TanStack Query client, SSE streaming hook |
| `auth/` | JWT auth context provider, secure refresh-token storage |
| `ui/` | NativeWind-styled reusable React Native components and design tokens |

## For AI Agents

### Working In This Directory
- Import shared UI components via the barrel: `import { Button, COLORS } from '@/shared/ui'` — do not import individual files directly.
- The `http` client from `api/http-client.ts` handles auth headers automatically once `setAccessToken()` is called by `AuthProvider`. Feature modules should only call `http.get/post/put/patch/delete` — never set tokens directly.
- `useAuth()` from `auth/auth-provider` is the only way to access auth state. It throws if used outside `<AuthProvider>` — which is mounted at the root layout.
- For AI/SSE endpoints, use `useSse` instead of `useQuery`. It provides start/stop control and streams partial text as the server emits tokens.
- `COLORS` is the source of truth for dynamic color values; static color utilities should use Tailwind class names where possible.
- `ApiError` (from `api/api-error.ts`) is the error type thrown by the HTTP client — catch it in error boundaries or mutation `onError` handlers.

### Testing Requirements
- Run `npm run typecheck` from `apps/mobile/` after any changes.
- Run `npm run lint` for Biome checks.
- Auth flow: test login/logout/register by running `expo start` and exercising `(auth)` screens.
- SSE: verify the AI tab streams responses correctly with a live backend.

### Common Patterns
- New UI components: use NativeWind `className` props, accept `className?: string` for composition, export from `ui/index.ts`.
- New API utilities: add to `api/` and document the export in this file.
- The `useSse` hook requires an `accessToken` string (from `useAuth().accessToken`) and a backend SSE path.

## Dependencies

### Internal
- Consumed by all `src/features/*/api.ts` files (via `@/shared/api/http-client`)
- Consumed by `app/_layout.tsx` (`AuthProvider`, `queryClient`)
- Consumed by `app/(app)/_layout.tsx` and `app/(auth)/_layout.tsx` (`useAuth`, `FullScreenLoader`)

### External
- `expo-secure-store` ~55.0.9 — encrypted device storage for refresh tokens
- `@tanstack/react-query` ^5.91.0 — `QueryClient` and provider
- `@expense-pet/shared` — `TokenResponse` type used in `AuthProvider`
- `nativewind` ^4.2.3, `tailwindcss` ^3.4.19 — UI component styling
- `react-native` 0.83.2 — base components (`View`, `Text`, `TextInput`, `ScrollView`, etc.)
- `@expo/vector-icons` ^15.0.2 — icons used in `category-icon.tsx` and other UI components

<!-- MANUAL: Manually added notes below this line are preserved on regeneration -->
