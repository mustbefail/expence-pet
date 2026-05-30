<!-- Parent: ../../AGENTS.md -->
<!-- Generated: 2026-05-30 | Updated: 2026-05-30 -->

# mobile

## Purpose
React Native mobile application for Expense Pet, built with Expo 55 and Expo Router v3. The app targets iOS, Android, and Web (via react-native-web). It uses a file-based routing system in the `app/` directory with two Expo Router route groups: `(app)` for authenticated screens (protected by auth guard) and `(auth)` for unauthenticated screens (login/register). Styling is done entirely with NativeWind v4 (Tailwind CSS for React Native) backed by a `global.css` and `tailwind.config.ts`. Server state is managed by TanStack Query v5; forms use React Hook Form with Zod validation via `@expense-pet/shared` schemas.

## Key Files
| File | Description |
|------|-------------|
| `app/_layout.tsx` | Root layout — wraps the entire app in `QueryClientProvider` and `AuthProvider`, imports `global.css` for NativeWind |
| `app.json` | Expo config: app name "Expense Pet", slug, scheme, icon/splash, Android adaptive icon |
| `package.json` | Workspace package `@expense-pet/mobile`; entry point is `expo-router/entry` |
| `global.css` | Tailwind/NativeWind global CSS entry, imported in root layout |
| `tailwind.config.ts` | Tailwind configuration for NativeWind |
| `nativewind-env.d.ts` | NativeWind type shims |
| `babel.config.js` | Babel config (required for NativeWind and Expo Router) |
| `metro.config.js` | Metro bundler config (NativeWind integration) |
| `tsconfig.json` | Extends `expo/tsconfig.base`; `@/*` maps to `./src/*` |

## Subdirectories
| Directory | Purpose |
|-----------|---------|
| `app/` | Expo Router file-based routes (see `app/AGENTS.md`) |
| `src/features/` | Feature-scoped API hooks and exports (see `src/features/AGENTS.md`) |
| `src/shared/` | Shared infrastructure: API client, auth, UI components (see `src/shared/AGENTS.md`) |
| `assets/` | Static assets: icon, splash, Android adaptive icon variants |

## For AI Agents

### Working In This Directory
- Path alias `@/` resolves to `./src/` — always use this for imports within `src/`.
- NativeWind is the only styling system. Do not use StyleSheet objects for new code; use `className` props with Tailwind utilities. The `COLORS` constant in `src/shared/ui/colors.ts` should be used for dynamic style values that cannot be expressed as static Tailwind classes.
- All route groups are inside `app/`. Authenticated routes live under `app/(app)/`, unauthenticated routes under `app/(auth)/`.
- Auth guards are implemented in layout files: `(app)/_layout.tsx` redirects unauthenticated users to `/(auth)/login`; `(auth)/_layout.tsx` redirects authenticated users to `/(app)/(tabs)`.
- The `@expense-pet/shared` package provides Zod schemas and TypeScript types shared with the backend — use these for form validation and API response typing.

### Testing Requirements
- Run `npm run typecheck` from this directory to check TypeScript errors.
- Run `npm run lint` to check Biome linting/formatting.
- No automated test suite is present yet; verify behavior by running `expo start`.

### Common Patterns
- Feature API hooks live in `src/features/<name>/api.ts` and are re-exported from `src/features/<name>/index.ts`.
- TanStack Query keys follow the pattern `<feature>Keys.<scope>` (e.g., `expenseKeys.list()`).
- Mutations call `queryClient.invalidateQueries` on success to keep UI in sync.
- Use `useAuth()` from `@/shared/auth/auth-provider` to access auth state and actions in any component.

## Dependencies

### Internal
- `@expense-pet/shared` — Zod schemas and shared TypeScript types (validation, API contracts)
- `src/shared/api/http-client` — typed HTTP client used by all feature API modules
- `src/shared/auth/auth-provider` — JWT auth context consumed across the app

### External
- `expo` ~55.0.7, `expo-router` ~55.0.6 — Expo SDK and file-based routing
- `react` 19.2.4, `react-native` 0.83.2 — core framework
- `nativewind` ^4.2.3, `tailwindcss` ^3.4.19 — utility-first styling
- `@tanstack/react-query` ^5.91.0 — server state management
- `react-hook-form` ^7.71.2, `@hookform/resolvers` ^5.2.2 — form handling
- `expo-secure-store` ~55.0.9 — secure JWT refresh token storage
- `react-native-reanimated` ^4.2.2 — animations
- `react-native-screens` ~4.23.0, `react-native-safe-area-context` ^5.7.0 — navigation primitives
- `@expo/vector-icons` ^15.0.2 — Ionicons icon set
- `zod` ^4.3.6 — runtime validation

<!-- MANUAL: Manually added notes below this line are preserved on regeneration -->
