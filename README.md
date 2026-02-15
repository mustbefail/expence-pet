# Expense Pet

Personal expense tracking app with gamification — virtual pet companion, points, and streaks.

Full-stack TypeScript monorepo, early stage.

## Tech Stack

| Layer       | Technology                                          |
| ----------- | --------------------------------------------------- |
| Frontend    | React 19, Vite 7, React Router v7, TanStack Query   |
| Backend     | Fastify 5, Prisma 7, PostgreSQL 16                  |
| Auth        | JWT (access + refresh tokens), argon2               |
| Validation  | Zod v4 (shared schemas between frontend and backend)|
| Tooling     | Turborepo, Biome.js, Husky, lint-staged             |
| Testing     | Vitest, Testing Library                             |
| Runtime     | Node.js 25                                          |

## Project Structure

```
expense-pet/
├── apps/
│   ├── api/          # Fastify backend
│   └── web/          # Vite + React frontend
├── packages/
│   └── shared/       # Zod validation schemas (@expense-pet/shared)
├── docs/             # Architecture and setup documentation (RU)
├── biome.json
├── turbo.json
└── docker-compose.yml
```

## Prerequisites

- Node.js >= 24 (see `.nvmrc` for exact version)
- Docker (for PostgreSQL)

## Getting Started

```bash
# Clone and install
git clone <repo-url>
cd expense-pet
nvm use
npm install

# Start PostgreSQL
docker compose up -d

# Generate Prisma client and run migrations
cd apps/api
npx prisma generate
npx prisma migrate dev
cd ../..

# Start all apps in dev mode
npm run dev
```

The API runs on `http://localhost:3000`, the web app on `http://localhost:5173`.

## Scripts

```bash
npm run dev          # Start all apps (turbo)
npm run build        # Build all packages/apps
npm run test         # Run tests across workspaces
npm run lint         # Biome check (linting + formatting)
npm run lint:fix     # Biome auto-fix
npm run lint:ci      # Biome CI mode (strict, for CI pipelines)
npm run format       # Biome format
npm run typecheck    # TypeScript type checking
npm run clean        # Remove dist/, .turbo, node_modules
```

## Architecture

- **3-layer pattern:** Routes (HTTP) → Services (business logic) → Repository (Prisma)
- Shared Zod schemas as single source of truth for validation
- Feature-based folder organization
- Conventional commits: `feat:`, `fix:`, `chore:`, `test:`, `docs:`

See `docs/` for detailed setup guide and DevOps roadmap.