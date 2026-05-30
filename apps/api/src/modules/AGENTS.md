<!-- Parent: ../../AGENTS.md -->
<!-- Generated: 2026-05-30 | Updated: 2026-05-30 -->

# src/modules

## Purpose
Feature modules for the Expense Pet API. Each subdirectory owns one business domain end-to-end: HTTP routes, business logic, and data access. All modules are mounted in `src/app.ts`; open modules (`auth`, `healthcheck`) are registered without auth; all others sit inside the scoped sub-router that enforces `app.authenticate`.

## Subdirectories
| Directory | Purpose |
|-----------|---------|
| `agent/` | Virtual pet agent customization — GET/PUT personality, name, gender, and outfit (see `agent/AGENTS.md`) |
| `ai/` | AI assistant — SSE-streamed Claude comments on expenses, observation persistence with exponential decay (see `ai/AGENTS.md`) |
| `auth/` | Authentication — register, login, token refresh, logout; argon2 password hashing, JWT access + refresh tokens |
| `budgets/` | Budget management — CRUD for user spending budgets per category and period |
| `categories/` | Expense categories — built-in and user-defined categories; 3-layer with repository |
| `expenses/` | Core expense tracking — CRUD for expenses with pagination; 2-layer (routes + service) |
| `healthcheck/` | Liveness probe — `GET /health` returns 200 with no auth requirement |
| `user/` | User profile — read and update the current user's profile data |

## For AI Agents

### Working In This Directory
Standard per-module file set (observed across modules):

| File | Role |
|------|------|
| `<domain>.routes.ts` | Fastify plugin (`FastifyPluginAsyncZod`) — defines HTTP handlers, mounts Zod schemas, instantiates service/repository |
| `<domain>.service.ts` | Business logic class — receives `PrismaClient` via constructor, no HTTP knowledge |
| `<domain>.repository.ts` | Data access class — wraps Prisma calls; present when query complexity warrants separation (e.g. `categories`, `ai`); omitted in simpler modules where the service queries Prisma directly |
| `__tests__/` | Vitest test files for this module — document testing requirements in the module's own AGENTS.md, not here |

Not all modules have a separate repository layer. `budgets` and `expenses` combine service + repository concerns in the service class. `agent` is routes-only (no service file) because all logic fits in the route handlers.

When adding a new module, use `npm run gen:module` (`scripts/gen-module.ts`) to scaffold the standard file set.

### Testing Requirements
- Tests live in `__tests__/` inside each module directory.
- Run all module tests: `npm run test` from `apps/api/`.
- Each module's own AGENTS.md describes module-specific test patterns.

### Common Patterns
- Export the route plugin as a named export: `export const <domain>Routes: FastifyPluginAsyncZod = async (app) => { ... }`.
- Instantiate service/repository at plugin registration time, not per-request.
- Use `@expense-pet/shared` schemas for request bodies and response shapes; define local Zod schemas inline for anything module-specific.
- Throw from `@/shared/errors` hierarchy; never send error responses manually.
- Chain `.catch(handlePrismaError)` from `@/shared/prisma-error` on Prisma `update`/`delete` calls.

## Dependencies

### Internal
- `@/shared/errors` — AppError subclasses
- `@/shared/prisma-error` — `handlePrismaError`
- `@/shared/schema` — `paramsSchema` (UUID id param)
- `@/shared/pagination` — `paginationSchema`, `paginate()`
- `@expense-pet/shared` — shared Zod schemas

<!-- MANUAL: Manually added notes below this line are preserved on regeneration -->
