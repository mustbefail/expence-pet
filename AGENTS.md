<!-- Generated: 2026-05-30 | Updated: 2026-05-30 -->

# Expense Pet — Monorepo Root

## Purpose
Expense Pet is a personal expense-tracking application with gamification (virtual pet companion, points, streaks). It is structured as a Turborepo monorepo with npm workspaces, containing three fully-built applications — a Fastify REST API, a Next.js web client, and an Expo mobile client — plus a shared Zod schema package that serves as the single source of truth for validation across all apps.

## Key Files
| File | Description |
|------|-------------|
| `package.json` | Root workspace manifest; defines all run scripts and dev tooling (Biome, Husky, commitlint) |
| `turbo.json` | Turborepo pipeline: `build` depends on `^build`, `test` depends on `^build`, `dev` is persistent/uncached |
| `biome.json` | Biome v2 config — single quotes, semicolons, 2-space indent, 100-char line width, `noConsole: warn`, import boundary rules |
| `commitlint.config.ts` | Enforces conventional commits (`feat:`, `fix:`, `chore:`, `test:`, `docs:`, etc.) |
| `docker-compose.yml` | Runs db (Postgres 16), api, web, Prisma Studio, and Caddy reverse proxy |
| `Caddyfile` | Proxy rules: `/api/*` → `api:3000`, `/documentation/*` → api Swagger, everything else → `web:3001`; includes LAN_IP section for Expo Go |
| `.nvmrc` | Node version pin (>=24) |

## Subdirectories
| Directory | Purpose |
|-----------|---------|
| `apps/api/` | Fastify 5 REST API — Prisma 7, PostgreSQL, JWT auth, Anthropic AI (see `apps/api/AGENTS.md`) |
| `apps/web/` | Next.js 16 web client — App Router, React 19, Tailwind v4, port 3001 (see `apps/web/AGENTS.md`) |
| `apps/mobile/` | Expo 55 mobile client — expo-router, React Native 0.83, NativeWind (see `apps/mobile/AGENTS.md`) |
| `packages/shared/` | `@expense-pet/shared` — Zod v4 schemas + error types shared by all apps (see `packages/shared/AGENTS.md`) |
| `docs/` | Project documentation in Russian — roadmap, whitepaper, design brief, review snapshots (see `docs/AGENTS.md`) |

## For AI Agents

### Working In This Directory
- All root-level commands run via Turborepo; changes to one app trigger downstream rebuilds for dependent tasks.
- `packages/shared` is consumed by all three apps — schema changes there affect everything.
- Biome is the sole linter/formatter; do not introduce ESLint or Prettier.
- Husky + lint-staged run Biome on staged files before commit.
- Conventional commits are enforced by commitlint.

### Testing Requirements
```bash
npm run typecheck   # TypeScript checking across all workspaces
npm run lint        # Biome check across the entire repo
npm run test        # Vitest (API only currently)
npm run build       # Full build; shared must build before apps
```

### Common Patterns
- Prefer lookup objects over `if/else` or `switch` for conditional dispatch (see CLAUDE.md).
- Never return sensitive fields (e.g., `passwordHash`) — use explicit `safeSelect` objects.
- Feature-based folder organisation inside each app (not by file type).
- Deep feature imports are restricted by Biome import boundary rules; use barrel `index.ts` exports.

## Dependencies

### Internal
- All apps depend on `packages/shared` (`@expense-pet/shared`).

### External
| Package | Role |
|---------|------|
| `turbo` | Monorepo task orchestration |
| `@biomejs/biome` | Linting, formatting, import organization |
| `@commitlint/cli` + `@commitlint/config-conventional` | Commit message enforcement |
| `husky` | Git hooks |
| `lint-staged` | Pre-commit Biome runs on staged files |

<!-- MANUAL: Manually added notes below this line are preserved on regeneration -->
