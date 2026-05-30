<!-- Parent: ../AGENTS.md -->
<!-- Generated: 2026-05-30 | Updated: 2026-05-30 -->

# src/modules/agent

## Purpose
Virtual pet agent customization domain. Exposes two authenticated endpoints that allow a user to read and update the personality and appearance configuration of their AI companion: `aiPersonality`, `agentName`, `agentGender`, and `agentOutfit`. All data is stored on the `User` model in the database. This module is routes-only — no separate service or repository file, because the logic is a direct Prisma read/update with no intermediate business rules.

## Key Files
| File | Description |
|------|-------------|
| `agent.routes.ts` | Defines `GET /agent` (read config) and `PUT /agent` (update config); uses `agentSelect` to project only the four agent fields, never returning `passwordHash` or other user fields |

## For AI Agents

### Working In This Directory
- The `agentSelect` constant (defined at the top of `agent.routes.ts`) is the safe projection used for both GET and PUT responses — add any new agent fields to this object, not inline inside handlers.
- Schemas come from `@expense-pet/shared`: `agentSchema` (response shape) and `updateAgentSchema` (PUT body). Any changes to the agent data shape must be coordinated with the shared package.
- The PUT handler chains `.catch(handlePrismaError)` on the Prisma `user.update` call — this is the required pattern for all update/delete operations.
- `request.userId` is populated by the `app.authenticate` preHandler registered in the parent scoped router; never pass the user id through the request body.

### Testing Requirements
- No `__tests__/` directory exists in this module at time of generation. Integration tests for agent endpoints can be added as `__tests__/agent.test.ts`.
- Test pattern: call `buildApp()`, inject a valid JWT bearer token, assert GET returns current agent config and PUT persists changes.

### Common Patterns
- Route response wraps the projected object: `{ agent: agentSchema }`.
- `agentSelect` projection object — shared between GET and PUT to guarantee consistent response shape.
- `handlePrismaError` in `.catch()` on the update call to surface P2025 (not found) as a 404.

## Dependencies

### Internal
- `@/shared/errors` — `NotFoundError`
- `@/shared/prisma-error` — `handlePrismaError`

### External
- `@expense-pet/shared` — `agentSchema`, `updateAgentSchema`
- `fastify-type-provider-zod` — `FastifyPluginAsyncZod`
- `zod` — response wrapper schema

<!-- MANUAL: Manually added notes below this line are preserved on regeneration -->
