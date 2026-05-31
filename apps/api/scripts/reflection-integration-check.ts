/**
 * Reflection PR1 integration check — run against a live dev Postgres, NOT part of `npm test`.
 * Usage: npm run check:reflection   (tsx --env-file=.env)
 * Verifies the add_reflection_system migration backfill:
 *  (1) exactly one expense_reflections row per existing expense,
 *  (2) re-running the backfill is idempotent (ON CONFLICT — count unchanged),
 *  (3) due_at == UTC instant of (date + 3 days) i.e. Date.UTC(y, m, d+3) — migration↔service parity.
 */
import { PrismaPg } from '@prisma/adapter-pg';
import { Prisma, PrismaClient } from '../generated/prisma/client';

const url = process.env.DATABASE_URL;
if (!url) throw new Error('DATABASE_URL not set (run via --env-file=.env)');

const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: url }) });

async function main() {
  const [counts] = await prisma.$queryRaw<Array<{ expenses: number; reflections: number }>>(
    Prisma.sql`SELECT (SELECT count(*)::int FROM "expenses") AS expenses,
                      (SELECT count(*)::int FROM "expense_reflections") AS reflections`,
  );
  console.log(
    '(1) counts: expenses=%d reflections=%d match=%s',
    counts.expenses,
    counts.reflections,
    counts.expenses === counts.reflections,
  );

  await prisma.$executeRaw(
    Prisma.sql`INSERT INTO "expense_reflections" ("id","expense_id","due_at","created_at")
               SELECT gen_random_uuid()::text, "id", ("date" + INTERVAL '3 days') AT TIME ZONE 'UTC', CURRENT_TIMESTAMP
               FROM "expenses" ON CONFLICT ("expense_id") DO NOTHING`,
  );
  const [after] = await prisma.$queryRaw<Array<{ n: number }>>(
    Prisma.sql`SELECT count(*)::int AS n FROM "expense_reflections"`,
  );
  console.log(
    '(2) after re-run reflections=%d idempotent=%s',
    after.n,
    after.n === counts.reflections,
  );

  const sample = await prisma.$queryRaw<Array<{ date: Date; due_at: Date }>>(
    Prisma.sql`SELECT e."date", r."due_at" FROM "expense_reflections" r
               JOIN "expenses" e ON e."id" = r."expense_id" LIMIT 3`,
  );
  for (const row of sample) {
    const d = new Date(row.date);
    const expected = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() + 3));
    const ok = new Date(row.due_at).getTime() === expected.getTime();
    console.log(
      '(3) parity: date=%s due_at=%s expected=%s ok=%s',
      d.toISOString().slice(0, 10),
      new Date(row.due_at).toISOString(),
      expected.toISOString(),
      ok,
    );
  }
  if (!sample.length) console.log('(3) parity: no expenses in DB to sample');
  console.log('OK: reflection backfill checks complete');
}

main()
  .catch((err) => {
    console.error('FAIL:', err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
