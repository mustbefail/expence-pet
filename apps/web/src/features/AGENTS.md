<!-- Parent: ../../AGENTS.md -->
<!-- Generated: 2026-05-30 | Updated: 2026-05-30 -->

# Features (`src/features`)

## Purpose
Feature-based modules, each encapsulating all code for a single product domain: API calls, types, React components, and hooks. This is the primary location for application business logic on the frontend. Each feature exposes a public API through a barrel `index.ts`; consumers import only from the feature root, never from internal paths.

## Subdirectories
| Directory | Purpose |
|-----------|---------|
| `agent/` | Pet character feature — API calls to the agent/pet backend endpoint and the full visual pet character (`components/pet/`) with cat body, face, outfit, and gender accent sub-components |
| `ai/` | AI assistant feature — SSE-streaming AI panel, comment feed, streaming text renderer, typing indicator, and TanStack Query hooks for AI comments and observations |
| `auth/` | Authentication forms and logic consumed by the `(auth)` route group (login, register) |
| `budgets/` | Budget CRUD API bindings |
| `categories/` | Category CRUD API bindings |
| `expenses/` | Expense CRUD API bindings (list, detail, create, update, delete) |
| `user/` | User profile API bindings |

## Key Files
| File | Description |
|------|-------------|
| `agent/index.ts` | Barrel re-export for the agent feature |
| `agent/api.ts` | Fetch wrappers for agent/pet backend endpoints |
| `agent/components/pet/pet.types.ts` | TypeScript types for pet gender, mood, outfit, etc. |
| `agent/components/pet/pet-cat.tsx` | Top-level pet character component composing face, outfit, and accent |
| `agent/components/pet/pet-face.tsx` | Renders the pet's facial expression based on mood |
| `agent/components/pet/pet-outfit.tsx` | Renders outfit layer on the pet |
| `agent/components/pet/pet-gender-accent.tsx` | Renders gender-specific visual accent |
| `agent/components/pet/index.ts` | Barrel for pet sub-components |
| `ai/index.ts` | Barrel re-export for all AI feature exports |
| `ai/ai.types.ts` | `AIStreamEvent` and related TypeScript types |
| `ai/api.ts` | Fetch wrappers for AI backend endpoints |
| `ai/components/ai-panel.tsx` | Main collapsible AI assistant panel |
| `ai/components/ai-comment-feed.tsx` | Scrollable feed of AI-generated expense comments |
| `ai/components/ai-collapse-button.tsx` | Toggle button to show/hide the AI panel |
| `ai/components/streaming-text.tsx` | Renders text that arrives incrementally from an SSE stream |
| `ai/components/typing-indicator.tsx` | Animated dots shown while AI is generating |
| `ai/hooks/use-ai-stream.ts` | Hook that connects to the SSE stream via `shared/api/use-sse` |
| `ai/hooks/use-ai-comments.ts` | TanStack Query hooks: `useAIComment`, `useAIObservations`, `useAICommentInvalidate`, query key factory `aiKeys` |
| `budgets/api.ts` | TanStack Query fetch wrappers for budget endpoints |
| `categories/api.ts` | TanStack Query fetch wrappers for category endpoints |
| `expenses/api.ts` | TanStack Query fetch wrappers for expense endpoints |
| `user/api.ts` | TanStack Query fetch wrappers for user/profile endpoints |

## For AI Agents

### Working In This Directory
- Each feature is self-contained. Do not import across feature boundaries (e.g., `features/ai` must not import from `features/agent`). Use `shared/` for anything needed by two or more features.
- All API calls use `http` from `@/shared/api/http-client`. Never use `fetch` directly inside features.
- Expose new public symbols only through the feature's `index.ts` barrel.
- Components that use React hooks or browser APIs must include `'use client'` at the top.
- TanStack Query query key factories (e.g., `aiKeys`) keep keys co-located with the hooks that use them.
- The `agent/components/pet/` sub-directory is intentionally deep but described at the feature level here — do not create a separate AGENTS.md for it.

### Testing Requirements
- `npm run typecheck` from `apps/web/` validates all feature TypeScript.
- `npm run lint` (Biome) enforces single quotes, semicolons, 100-char width.
- For AI streaming: test SSE-based hooks require a live backend; unit-testable logic should be extracted to pure functions.

### Common Patterns
- Feature `api.ts` files wrap `http.get / http.post / http.put / http.del` and are called from TanStack Query `queryFn` / `mutationFn`.
- Lookup objects preferred over `switch`/`if-else` for mapping codes to behavior.
- Components use `clsx` + `tailwind-merge` via `@/shared/utils/cn` for class composition.
- Types are co-located with the feature (`ai.types.ts`, `pet.types.ts`) rather than in a global types directory.

## Dependencies

### Internal
- `@/shared/api/http-client` — `http` object used by all feature `api.ts` files
- `@/shared/api/use-sse` — SSE hook consumed by `ai/hooks/use-ai-stream`
- `@/shared/ui` — atomic UI components used by feature components
- `@/shared/utils/cn` — class composition utility

### External
- `@tanstack/react-query` — `useQuery`, `useMutation`, `useQueryClient` in feature hooks
- `react-hook-form` + `@hookform/resolvers/zod` — used in auth forms
- `zod` / `@expense-pet/shared` — validation schemas for form resolvers
- `lucide-react` — icons used inside feature components

<!-- MANUAL: Manually added notes below this line are preserved on regeneration -->
