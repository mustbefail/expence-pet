## Handoff: team-plan → team-exec (Phase 1 Foundation)

- **Decided:**
  - Approved plan: `.omc/plans/web-design-adaptation.md` (consensus reached, 24/24)
  - Phase 1 (Foundation) — current scope. Phases 2-10 — окремими teams після Phase 1 acceptance.
  - 3-worker team з dependencies. Track A (tokens+utils+deps+spike) → blocking → Track B (new atoms+icons) + Track C (upgrade existing atoms) → Track D (layout+boundaries)
  - Workers — `executor` (sonnet); critical foundation у `executor` (opus model upgrade — НЕ потрібно для Phase 1, стандарт sonnet)
  - Pet character work — Phase 2 (НЕ цієї фази)
  - All Phase 1 files lives in `apps/web/`; no backend changes

- **Rejected:**
  - 4+ workers — overhead для well-bounded tracks (A blocks B/C, C+B блокують D). 3 з тонкою dependency graph оптимально.
  - Big-bang single-worker — повільно, не використовує parallelism
  - Spawning все одразу без dependencies — race на shared/ui/index.ts barrel

- **Risks:**
  - shared/ui/index.ts barrel — multiple workers оновлюють → use append-only pattern, остаточний merge у `team-verify`
  - globals.css token migration — critical для всіх атомів; Track A блокує B/C
  - `tailwind-merge` + `next-themes` + `zustand` + `recharts` — нові deps, потребують `npm install` після package.json edit
  - Recharts bundle spike — може exceed 320kb gzip → потрібен fallback chain (visx → pure SVG)
  - Existing pages в `apps/web/src/app/(app)/*` мають продовжувати працювати у transient state (Phase 1 не торкається їх внутрішнього коду, тільки AppShell вкручується через `(app)/layout.tsx`)

- **Files (key reference):**
  - Plan: `.omc/plans/web-design-adaptation.md` §Phase 1 (lines 522-625)
  - Token source: `refs/claude design/styles.css`
  - Icon source: `refs/claude design/icons.jsx`
  - AppShell reference: `refs/claude design/app.jsx`
  - Nav config reference: `refs/claude design/app.jsx` NAV_ITEMS/NAV_GAME/NAV_PET
  - Existing `apps/web/src/shared/ui/*.tsx` — UPGRADE targets
  - Existing `apps/web/src/app/layout.tsx` — UPGRADE (ThemeProvider)
  - Existing `apps/web/src/app/(app)/layout.tsx` — UPGRADE (AppShell)
  - Existing `apps/web/src/app/globals.css` — REPLACE tokens

- **Remaining for team-exec:**
  - Worker spawn з pre-assigned owners
  - Per-track execution + tests
  - Worker messages → lead аck'ає completed tasks
  - Lead викликає `team-verify` stage коли всі real tasks completed

- **Verification gate (team-verify entry criteria, plan §Phase 1 acceptance):**
  - `npm run typecheck && npm run lint && npm run build && npm run test` all pass
  - Bundle: main route gzip ≤ 320kb
  - Manual dev-server smoke: login → `/` показує AppShell + theme toggle працює без FOUC
  - Biome `noRestrictedImports` блокує штучний deep import
