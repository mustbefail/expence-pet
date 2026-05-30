## Handoff: team-plan → team-exec (Phase 2 Pet + AI Panel)

- **Decided:**
  - Phase 1 merged to feat/web-mvp (commit 00e5a93). All Phase 1 atoms + AppShell live.
  - 2-worker team з parallel tracks: Pet (track A) + AI panel (track B). Lead handles verify.
  - **`@expense-pet/shared` types** — `AiComment`, `AiObservation` schemas вже існують у `packages/shared/src/schemas/ai.ts`. Phase 2 хуки/компоненти імпортують типи з shared, не redefine.
  - `AIStreamEvent` (SSE wire format) — client-only discriminated union у `features/ai/ai.types.ts`. Має дзеркалити backend SSE (`apps/api/src/modules/ai/`).
  - PetCat — у `features/agent/`. Cross-feature import у AI panel header — через `features/agent/index.ts` barrel (документована винятка з §2.2 plan).

- **Rejected:**
  - 3 workers — overhead для well-scoped 2 tracks. Скоріше bottleneck на coordination.
  - Re-define `AiComment` локально — порушує DRY + source-of-truth з backend.

- **Risks:**
  - AIStreamEvent contract має співпадати з backend — звірити з `apps/api/src/modules/ai/ai.routes.ts` SSE response format у Phase 2.
  - PetCat decomposition (state×outfit×gender) — exhaustive lookup-maps обов'язкові.
  - `ai-panel-slot.tsx` (зараз empty placeholder) — UPGRADE з реальним AIPanel в Track B після всіх AI dependencies.
  - Existing `apps/web/src/features/{agent,ai}/api.ts` вже існують — Phase 2 hooks додаються поряд, не переписують API layer.

- **Files (key reference):**
  - Plan: `.omc/plans/web-design-adaptation.md` §Phase 2 (lines 627-678)
  - Pet reference: `refs/claude design/pet.jsx` (~233 lines, 4 states × 6 outfits)
  - AI panel reference: `refs/claude design/ai-panel.jsx`
  - Shared types: `packages/shared/src/schemas/ai.ts` (aiCommentSchema, aiObservationSchema)
  - Existing SSE hook: `apps/web/src/shared/api/use-sse.ts`
  - Existing agent API: `apps/web/src/features/agent/api.ts`
  - Existing ai API: `apps/web/src/features/ai/api.ts`
  - AI panel slot to upgrade: `apps/web/src/shared/layout/ai-panel-slot.tsx` (Phase 1 placeholder)

- **Remaining for team-exec:**
  - Pet character decomposed in features/agent/components/pet/
  - AI panel: atomic components + types + hooks + composition + slot integration

- **Verification gate (Phase 2 acceptance per plan):**
  - PetCat: 4 states × 6 outfits × 3 gender без візуальних артефактів
  - AI panel показує persistent header + feed з ≥3 mock-коментарями
  - StreamingText демонструє word-by-word reveal
  - `aria-live="polite"` на feed
  - typecheck && lint && build pass
