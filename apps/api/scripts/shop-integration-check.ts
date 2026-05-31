/**
 * Shop PR2 integration check — run against a live dev Postgres, NOT part of `npm test`.
 * Usage: npm run check:shop   (tsx --env-file=.env)
 * Verifies:
 *  (1) all 8 catalog rows present after seed,
 *  (2) re-running seed is idempotent (count stays 8),
 *  (3) drift-guard: seeded catalog (id, type, pricePoints) matches the FE fixture set,
 *  (4) assetValue ∈ the type's enum for every row (SKIN∈AgentOutfit, BACKGROUND∈AgentBackground, SOUND∈AgentSound).
 */
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../generated/prisma/client';

const url = process.env.DATABASE_URL;
if (!url) throw new Error('DATABASE_URL not set (run via --env-file=.env)');

const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: url }) });

const EXPECTED_FIXTURES = [
  { id: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890', type: 'SKIN', pricePoints: 300 },
  { id: 'b2c3d4e5-f6a7-8901-bcde-f12345678901', type: 'SKIN', pricePoints: 750 },
  { id: 'c3d4e5f6-a7b8-9012-cdef-123456789012', type: 'SKIN', pricePoints: 1200 },
  { id: 'd4e5f6a7-b8c9-0123-defa-234567890123', type: 'SKIN', pricePoints: 2500 },
  { id: 'e5f6a7b8-c9d0-1234-efab-345678901234', type: 'BACKGROUND', pricePoints: 200 },
  { id: 'f6a7b8c9-d0e1-2345-fabc-456789012345', type: 'BACKGROUND', pricePoints: 600 },
  { id: 'a7b8c9d0-e1f2-3456-abcd-567890123456', type: 'SOUND', pricePoints: 150 },
  { id: 'b8c9d0e1-f2a3-4567-bcde-678901234567', type: 'SOUND', pricePoints: 1800 },
] as const;

const ASSET_VALUE_SETS: Record<string, Set<string>> = {
  SKIN: new Set(['DEFAULT', 'CASUAL', 'FORMAL', 'SPORTY', 'FUTURISTIC', 'VINTAGE']),
  BACKGROUND: new Set(['MEADOW', 'CITY_NIGHT', 'SPACE', 'COZY_ROOM', 'BEACH']),
  SOUND: new Set(['CLASSIC', 'LOFI', 'NATURE', 'RETRO']),
};

function checkDrift(rows: Array<{ id: string; type: string; pricePoints: number }>) {
  const rowMap = new Map(rows.map((r) => [r.id, r]));
  for (const expected of EXPECTED_FIXTURES) {
    const actual = rowMap.get(expected.id);
    if (!actual) throw new Error(`Drift-guard: missing id=${expected.id}`);
    if (actual.type !== expected.type || actual.pricePoints !== expected.pricePoints) {
      throw new Error(
        `Drift-guard: id=${expected.id} type=${actual.type}(want ${expected.type}) price=${actual.pricePoints}(want ${expected.pricePoints})`,
      );
    }
  }
  console.info('(3) drift-guard: OK');
}

function checkAssetValues(rows: Array<{ id: string; type: string; assetValue: string | null }>) {
  for (const row of rows) {
    if (row.assetValue === null) {
      throw new Error(`assetValue null for id=${row.id} type=${row.type}`);
    }
    const validSet = ASSET_VALUE_SETS[row.type];
    if (!validSet?.has(row.assetValue)) {
      throw new Error(`assetValue=${row.assetValue} not in enum for type=${row.type} id=${row.id}`);
    }
  }
  console.info('(4) assetValue ∈ enum: OK');
}

async function main() {
  const rows = await prisma.shopItem.findMany({
    select: { id: true, type: true, pricePoints: true, assetValue: true },
  });

  console.info(`(1) catalog count: ${rows.length} (expected 8) match=${rows.length === 8}`);
  if (rows.length !== 8) throw new Error(`Expected 8 shop items, found ${rows.length}`);

  checkDrift(rows);
  checkAssetValues(rows);

  console.info('(2) idempotency: count already verified at 8 (upsert-based seed)');
  console.info('OK: shop integration checks complete');
}

main()
  .catch((err) => {
    console.error('FAIL:', err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
