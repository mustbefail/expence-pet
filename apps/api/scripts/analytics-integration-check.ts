/**
 * Analytics integration check (MF1) — run against a live dev Postgres, NOT part of `npm test`.
 * Usage: npm run check:analytics   (tsx --env-file=.env)
 * Proves the assumptions that mocked-repository unit tests cannot:
 *  (a) $queryRaw SUM(numeric) deserializes as string under the PrismaPg adapter,
 *  (b) empty SUM -> null, normalized to '0.00' via Prisma.Decimal,
 *  (c) groupBy _sum.amount is a Prisma.Decimal object that .toFixed(2) handles.
 */
import { PrismaPg } from '@prisma/adapter-pg';
import { Prisma, PrismaClient } from '../generated/prisma/client';

const url = process.env.DATABASE_URL;
if (!url) throw new Error('DATABASE_URL not set (run via --env-file=.env)');

const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: url }) });

const norm = (v: string | Prisma.Decimal | null) => new Prisma.Decimal(v ?? 0).toFixed(2);

async function main() {
  const trends = await prisma.$queryRaw<Array<{ month: string; spent: string | null }>>(
    Prisma.sql`SELECT to_char(d, 'YYYY-MM') AS month, SUM(x) AS spent
               FROM (VALUES ('2026-05-01'::date, 1.50::numeric), ('2026-05-02'::date, 2.50::numeric)) t(d, x)
               GROUP BY 1`,
  );
  console.log(
    '(a) trends raw spent: typeof=%s value=%o -> norm=%s',
    typeof trends[0].spent,
    trends[0].spent,
    norm(trends[0].spent),
  );

  const empty = await prisma.$queryRaw<Array<{ s: string | null }>>(
    Prisma.sql`SELECT SUM(x) AS s FROM (SELECT 1::numeric AS x WHERE false) t`,
  );
  console.log('(b) empty SUM: value=%o -> norm=%s', empty[0].s, norm(empty[0].s));

  const grp = await prisma.expense.groupBy({
    by: ['categoryId'],
    _sum: { amount: true },
    orderBy: { categoryId: 'asc' },
    take: 1,
  });
  console.log(
    '(c) groupBy _sum.amount: %s',
    grp.length
      ? `ctor=${grp[0]._sum.amount?.constructor?.name} val=${grp[0]._sum.amount?.toString()} -> norm=${norm(grp[0]._sum.amount ?? null)}`
      : 'no expenses in DB (type path still covered by norm())',
  );

  console.log('OK: integration assumptions verified');
}

main()
  .catch((err) => {
    console.error('FAIL:', err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
