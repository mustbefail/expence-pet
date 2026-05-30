<!-- Parent: ../../AGENTS.md -->
<!-- Generated: 2026-05-30 | Updated: 2026-05-30 -->

# packages/shared — @expense-pet/shared

## Purpose
The `@expense-pet/shared` package is the single source of truth for data validation across the monorepo. It exports Zod v4 schemas for every domain entity and operation (auth, user, expense, category, budget, AI) plus shared TypeScript error types. All three apps (`api`, `web`, `mobile`) consume it directly from source via the `"*"` workspace reference — no build step is required at runtime.

## Key Files
| File | Description |
|------|-------------|
| `src/index.ts` | Root barrel — re-exports everything from `./schemas` and `./types` |
| `src/schemas/index.ts` | Schema barrel — re-exports all domain schema modules |
| `src/schemas/auth.ts` | Login, register, token refresh, and password-change schemas |
| `src/schemas/user.ts` | User profile read/update schemas |
| `src/schemas/expense.ts` | Expense create/update/query schemas |
| `src/schemas/category.ts` | Category create/update schemas |
| `src/schemas/budget.ts` | Budget create/update/period schemas |
| `src/schemas/ai.ts` | AI assistant request/response schemas |
| `src/schemas/utils.ts` | Reusable schema primitives (pagination, date ranges, IDs, etc.) |
| `src/types/errors.ts` | Shared error type definitions |
| `src/types/index.ts` | Types barrel |
| `package.json` | Package manifest; exports `src/index.ts` directly for both types and runtime |

## For AI Agents

### Working In This Directory
- This package is consumed by `apps/api`, `apps/web`, and `apps/mobile` — any breaking schema change cascades to all three.
- The package exports source TypeScript directly (no `dist/`); `tsc` is only needed for standalone type-checking.
- Zod v4 is used (`zod ^4.3.6`); do not use Zod v3 APIs (`z.string().nonempty()` etc. removed in v4).
- Keep schemas in the appropriate domain file; do not add app-specific logic here.
- Add shared primitives (pagination helpers, ID validators) to `utils.ts`, not inline in domain schemas.

### Testing Requirements
```bash
npm run typecheck -w packages/shared   # TypeScript check only; no test suite in this package
npm run build -w packages/shared       # Verifies tsc compilation to dist/
```

### Common Patterns
- All schemas are plain Zod objects; inferred TypeScript types are derived with `z.infer<typeof Schema>`.
- Schema files export both the Zod schema and the inferred type (e.g. `export type CreateExpense = z.infer<typeof CreateExpenseSchema>`).
- Avoid `z.any()` — use precise types or `z.unknown()` with a refinement.

## Dependencies

### Internal
None — this package has no internal workspace dependencies.

### External
| Package | Role |
|---------|------|
| `zod ^4.3.6` | Schema definition and runtime validation |
| `typescript` (devDep, via root) | Type checking |

<!-- MANUAL: Manually added notes below this line are preserved on regeneration -->
