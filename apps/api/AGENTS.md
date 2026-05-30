<!-- Parent: ../../AGENTS.md -->
<!-- Generated: 2026-05-30 | Updated: 2026-05-30 -->

# apps/api

## Purpose
Fastify 5 REST API backend for Expense Pet. Implements JWT-based authentication (access token 15 min, refresh token 30 days via httpOnly cookie), full CRUD for expenses/categories/budgets, an AI assistant powered by Anthropic Claude (SSE streaming), and a virtual pet agent customization domain. The app follows a strict 3-layer pattern: Routes (HTTP binding + Zod validation) → Services (business logic) → Repository (data access via Prisma). PostgreSQL is accessed through the Prisma ORM with the `@prisma/adapter-pg` driver adapter. Shared Zod schemas from `@expense-pet/shared` are the single source of truth for request/response validation across the full stack.

## Key Files
| File | Description |
|------|-------------|
| `src/app.ts` | `buildApp()` — constructs and configures the Fastify instance, registers all plugins, and mounts all route groups |
| `src/server.ts` | Entry point; calls `buildApp()` and starts listening |
| `src/app.test.ts` | Top-level integration tests for the app |
| `prisma/schema.prisma` | Prisma data model: User, Expense, Category, UserCategory, Budget, AiObservation, AiComment |
| `prisma/seed.ts` | Database seed script — run with `npm run db:seed` |
| `prisma.config.ts` | Prisma CLI configuration |
| `scripts/gen-module.ts` | Code-generation helper that scaffolds a new module with the standard file set |
| `tsconfig.json` | TypeScript config; defines path aliases `@/modules/*`, `@/shared/*`, `@/config/*`, `@/prisma/*` |
| `vitest.config.ts` | Vitest configuration |
| `Dockerfile.dev` | Development Docker image |

## Subdirectories
| Directory | Purpose |
|-----------|---------|
| `src/` | All application source code |
| `src/config/` | Environment validation (`env.ts`) and plugin configuration (`plugin.config.ts`) |
| `src/plugins/` | Fastify plugins: `auth.ts` (JWT + `app.authenticate` decorator), `prisma.ts` (PrismaClient lifecycle), `error-handler.ts` (centralised error serialisation) |
| `src/shared/` | Cross-cutting utilities: `errors.ts` (AppError hierarchy), `prisma-error.ts` (`handlePrismaError`), `pagination.ts`, `schema.ts` (shared `paramsSchema`), `utils.ts` |
| `src/modules/` | Feature modules — see `src/modules/AGENTS.md` |
| `prisma/` | Prisma schema (`schema.prisma`), migrations folder, and `seed.ts` |
| `generated/` | Auto-generated Prisma client — **never edit manually** |
| `scripts/` | Developer tooling scripts |

## For AI Agents

### Working In This Directory
- All imports use TypeScript path aliases (`@/modules/...`, `@/shared/...`, `@/prisma/client`). Use these — never relative paths like `../../`.
- The Prisma client is available as `app.prisma` (injected by `prismaPlugin`). Do not import or instantiate it directly in route files.
- All protected routes go inside the scoped sub-router in `buildApp()` that attaches `app.authenticate` as a `preHandler`. Open routes (`/auth`, `/health`) are registered outside.
- Validation uses `fastify-type-provider-zod`. Schema objects must include `body`, `params`, `querystring`, and `response` fields typed with Zod. Import shared schemas from `@expense-pet/shared`; local schemas go in `src/shared/` or alongside the module.
- Error responses are standardised by `errorHandlerPlugin`. Throw from the `AppError` class hierarchy (`NotFoundError`, `UnauthorizedError`, `ConflictError`, etc.) from `@/shared/errors` — never call `reply.status(...).send(...)` for errors.
- Use `handlePrismaError` from `@/shared/prisma-error` in `.catch()` on Prisma `update` / `delete` / `create` calls that may produce P2025/P2002 errors.
- **Never return `passwordHash`** in any response. Use an explicit `select` object that omits it (follow the `safeSelect` / `agentSelect` pattern seen in existing services and route files).
- Prefer a lookup object (`PRISMA_ERROR_MAP`, `ERROR_MAP`) over `switch` / `if-else` chains for conditional dispatch.

### Testing Requirements
- Run tests: `npm run test` (Vitest)
- Tests live in `__tests__/` subdirectories inside each module, plus `src/app.test.ts` at the top level.
- Do not create AGENTS.md inside `__tests__/` directories; document test requirements in the parent module's AGENTS.md instead.
- Integration tests use the real `buildApp()` factory with an in-process Fastify instance.

### Common Patterns
- Route file exports a single `FastifyPluginAsyncZod` function named `<domain>Routes`.
- Service class is instantiated at route registration time with `new <Domain>Service(app.prisma)`.
- Repository class receives `PrismaClient` via constructor injection.
- Rate limiting per route: pass `config: { rateLimit: { max: N, timeWindow: '...' } }` inside the route options `config` key.
- Swagger docs are mounted at `/documentation` in non-production environments only.

## Dependencies

### Internal
- `@expense-pet/shared` — shared Zod schemas for request/response bodies (imported as workspace dependency)
- `@/prisma/client` — generated Prisma client (from `generated/prisma/`)

### External
- `fastify` ^5.7.4 — HTTP framework
- `@fastify/jwt` ^10.0.0 — JWT plugin; decodes bearer tokens into `request.userId`
- `@fastify/cookie` ^11.0.2 — cookie support for refresh token
- `@fastify/cors`, `@fastify/helmet`, `@fastify/rate-limit` — security middleware
- `@fastify/swagger` + `@fastify/swagger-ui` — OpenAPI docs
- `fastify-type-provider-zod` ^6.1.0 — Zod schema integration
- `argon2` ^0.44.0 — password hashing
- `jsonwebtoken` ^9.0.3 — refresh token signing/verification (separate from `@fastify/jwt`)
- `@prisma/client` ^7.4.1 + `@prisma/adapter-pg` ^7.4.0 — ORM with native Postgres driver adapter
- `@anthropic-ai/sdk` ^0.80.0 — Claude API client for AI features
- `zod` ^4.3.6 — schema validation

<!-- MANUAL: Manually added notes below this line are preserved on regeneration -->
