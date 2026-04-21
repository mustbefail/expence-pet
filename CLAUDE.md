# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Expense Pet is a personal expense tracking app with gamification (virtual pet companion, points, streaks). Full-stack TypeScript monorepo, early stage — shared schemas exist but apps/api and apps/web are not yet implemented. Documentation is in Russian.

## Monorepo Structure

- **Turborepo** with npm workspaces
- `apps/api/` — Fastify backend (planned, not yet built)
- `apps/web/` — Vite + React frontend (planned, not yet built)
- `packages/shared/` — Zod validation schemas shared between frontend and backend (`@expense-pet/shared`)

## Commands

```bash
npm run dev          # Start all apps in dev mode (turbo)
npm run build        # Build all packages/apps (turbo)
npm run test         # Run tests across workspaces (turbo)
npm run lint         # Biome check (linting + formatting)
npm run lint:fix     # Biome auto-fix
npm run format       # Biome format --write
npm run typecheck    # TypeScript type checking (turbo)
npm run clean        # Remove dist/, .turbo, node_modules
```

## Tech Stack

- **Linting/Formatting:** Biome.js (not ESLint/Prettier) — single quotes, semicolons, 2-space indent, 100 char width
- **Node version:** 25 (see `.nvmrc`)
- **Validation:** Zod v4 schemas in `packages/shared`
- **Planned backend:** Fastify, Prisma, PostgreSQL, JWT auth (argon2)
- **Planned frontend:** React 19, React Router v7, TanStack Query, React Hook Form

## Architecture (from docs/)

- **3-layer pattern:** Routes (HTTP) → Services (business logic) → Repository (data access via Prisma)
- Shared Zod schemas are the single source of truth for validation between frontend and backend
- Conventional commits: `feat:`, `fix:`, `chore:`, `test:`, `docs:`
- Feature-based folder organization (not by file type)
- Detailed implementation roadmap in `docs/expense-pet-roadmap.md` (10 stages, Stage 0 = foundation CRUD + auth)

## Coding Conventions

- **Mapping over if/switch:** Prefer lookup objects over `if/else` chains or `switch` statements for conditional logic
  ```ts
  // ✗ switch
  switch (code) {
    case 'P2025': throw new NotFoundError();
    case 'P2002': throw new ConflictError();
  }
  // ✓ map
  const ERROR_MAP = { P2025: new NotFoundError(), P2002: new ConflictError() };
  if (ERROR_MAP[code]) throw ERROR_MAP[code];
  ```
- **Prisma errors:** Use `handlePrismaError` from `@/shared/prisma-error` in `.catch()` on update/delete operations
- **Safe select:** Never return `passwordHash` or other sensitive fields — use a `const safeSelect` object shared across service methods

## Biome Configuration Notes

- `noConsole`: warn (allows `console.warn`, `console.error`, `console.info`)
- `noExplicitAny`: warn (disabled in test files)
- `noUnusedVariables`: warn
- Ignored paths: `node_modules`, `dist`, `.turbo`, `coverage`, Prisma migrations, `*.gen.ts`
