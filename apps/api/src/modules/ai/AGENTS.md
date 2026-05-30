<!-- Parent: ../AGENTS.md -->
<!-- Generated: 2026-05-30 | Updated: 2026-05-30 -->

# src/modules/ai

## Purpose
AI assistant domain. Generates contextual comments on individual expenses using DeepSeek (OpenAI-compatible API) via SSE streaming, and maintains a persistent observation graph of user spending habits. Each comment generation call also exposes a function tool (`save_observations`) that returns structured observations; these are upserted with exponential-weight decay so that stale habits naturally become dormant over time. The module covers three layers: routes (SSE streaming + REST), service (DeepSeek API orchestration + observation processing), and repository (Prisma queries for observations and comments).

## Key Files
| File | Description |
|------|-------------|
| `ai.routes.ts` | Three endpoints: `GET /ai/expenses/:id/stream` (SSE streaming comment), `GET /ai/expenses/:id/comment` (cached comment), `GET /ai/observations` (active observations), `POST /ai/observations/decay` (trigger weight decay) |
| `ai.service.ts` | `AiService` — receives an injected `AiRepository` (no `PrismaClient`, no direct DB access); builds system/user prompts personalised to the user's agent config, calls `openai.chat.completions.stream()` (DeepSeek base URL), emits text deltas via callback, processes `save_observations` tool calls asynchronously |
| `ai.constants.ts` | All numeric/config constants for the module (weight thresholds, decay K, limits, token cap, tag-extraction params) — shared by service AND repository (single source of truth, e.g. `DORMANT_WEIGHT_THRESHOLD`). Also holds `SAVE_OBSERVATIONS_TOOL` (schema sourcing its descriptions from `aiMessagesUkr`) |
| `aiMessagesUkr.ts` | All Ukrainian model-facing text (personality prompts, gender pronouns, system-prompt parts, user-message builders, tool descriptions), parameterised messages as functions. Exports `type AiMessages = typeof aiMessagesUkr`. **For an English version, add `aiMessagesEng.ts` mirroring `AiMessages`** and select by locale. Internal English error/log strings are NOT here (they're not model-facing) |
| `ai.repository.ts` | `AiRepository` — all DB access for the module. `AiObservation` (find by tags, upsert, decay all weights, `getActiveObservations`, `getAllObservations`) and `AiComment` (save, find by expense). **Cross-domain reads** `findExpenseForComment` / `findUserForComment` / `findExpenseOwnership` read `expense`/`user` — a pragmatic exception (no precedent), tagged as migration candidates for a future `ExpensesRepository`/`UserRepository`. `findUserForComment`'s select overlaps but is NOT identical to `agent.routes.ts` `agentSelect`. `getAllObservations` is distinct from `getActiveObservations` (no `weight > 0.05` filter, no `take`) |

## For AI Agents

### Working In This Directory
- **Layering (Pattern A / repository-DI, same as `categories`)**: `ai.routes.ts` constructs `const repository = new AiRepository(app.prisma)` and injects it — `new AiService(repository, app.log)`. The service never sees `PrismaClient`; all DB access goes through the repository. Route handlers must NOT touch `app.prisma.<model>.*` (e.g. `/observations` calls `service.getAllObservations`).
- **SSE route**: `GET /ai/expenses/:id/stream` uses `reply.raw` directly (bypasses Fastify serialisation). The route schema sets `hide: true` because SSE is incompatible with Zod response serialisation. Write to `reply.raw` with `data: ...\n\n` format; always end with `data: [DONE]\n\n` and call `reply.raw.end()`.
- **OpenAI SDK (DeepSeek)**: `AiService` instantiates `new OpenAI({ baseURL: env.DEEPSEEK_BASE_URL })` internally. The model is read from `env.DEEPSEEK_MODEL`. The stream call uses `tool_choice: 'auto'` — under the OpenAI-compatible API `message.content` is nullable, so forcing a tool call would risk an empty comment; instead the system prompt instructs the model to call `save_observations` after writing the comment, and observation processing is skipped when no tool call is returned. Tool-call `arguments` arrive as a JSON string and are parsed defensively (`parseObservations`). The OpenAI client is constructed internally in the ctor (reads `env`, hence the test env-mock) — a future decoupling candidate (inject it) if SSE integration tests are added.
- **Observation weight model**: each `AiObservation` row has a `weight` float. Weights are boosted on each trigger (upsert action `'create'` increments, `'update'` increments by less) and decay exponentially via `decayAllWeights()` using `DECAY_K = 0.05`. Observations with `weight <= DORMANT_THRESHOLD (0.05)` are excluded from active context.
- **Tag extraction**: tags are derived from `categoryTitle` + first 3 words of `description` in `AiService.extractTags()`. Observations are matched against these tags before the DeepSeek call so relevant history is included in the prompt.
- **Async observation processing**: `processObservations()` is fired in the background after the stream ends (`.catch(err => log.error(...))`). Errors do not fail the SSE response.
- `request.userId` is injected by the parent scoped router's `app.authenticate` preHandler.
- Shared Zod schemas `aiCommentSchema` and `aiObservationSchema` come from `@expense-pet/shared`.

### Testing Requirements
- `__tests__/ai.service.test.ts` exists. Because `ai.service.ts` imports `@/config/env` (eager `envSchema.parse`) and constructs `new OpenAI()` in the ctor, the test MUST hoist `vi.mock('@/config/env', () => ({ env: { DEEPSEEK_API_KEY: 'x', DEEPSEEK_BASE_URL: 'https://x', DEEPSEEK_MODEL: 'x' } }))` with **truthy** creds (precedent: `auth/__tests__/auth.service.test.ts`). The service is tested by mocking the injected `AiRepository` (DI makes this trivial).
- Load-bearing test: `getComment` IDOR ordering — when `findExpenseOwnership` returns null, `getCommentByExpenseId` (unscoped) must NOT be called and `NotFoundError` is thrown.
- **Known coverage debt** (deferred, not silently dropped): `streamComment` (the SSE/stream path) and the pure helpers `extractTags`/`parseObservations`/`buildSystemPrompt`/`buildUserMessage` are untested. SSE integration tests require a streaming-capable client and the OpenAI client to be injectable.

### Common Patterns
- `AiService` constructor receives `(repo: AiRepository, log: FastifyBaseLogger)` — the repo is injected by the route; the logger reports background processing errors.
- `AiRepository` constructor receives only `(prisma: PrismaClient)` and is the sole holder of `PrismaClient` in the module.
- Observation upsert logic: if the tag already exists in `existingMatched`, use `'update'`; otherwise use the action from the tool response (`'create'` or `'ignore'`).
- System prompt is built from the user's `aiPersonality` enum and `agentGender` (pronoun selection), followed by fixed instructions to respond only in Ukrainian and to keep comments to 1-2 sentences.

## Dependencies

### Internal
- `@/shared/errors` — `NotFoundError`
- `@/shared/schema` — `paramsSchema`
- `@/config/env` — `env.DEEPSEEK_MODEL`, `env.DEEPSEEK_API_KEY`, `env.DEEPSEEK_BASE_URL`

### External
- `openai` ^6.39.1 — OpenAI-compatible streaming API used against DeepSeek (`openai.chat.completions.stream()`)
- `@expense-pet/shared` — `aiCommentSchema`, `aiObservationSchema`
- `fastify-type-provider-zod` — `FastifyPluginAsyncZod`
- `zod` — inline response schemas

<!-- MANUAL: Manually added notes below this line are preserved on regeneration -->
