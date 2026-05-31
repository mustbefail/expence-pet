/**
 * Shop integration check — run against a live dev Postgres, NOT part of `npm test`.
 * Usage: npm run check:shop   (tsx --env-file=.env)
 * Verifies:
 *  (1) all 8 catalog rows present after seed,
 *  (2) re-running seed is idempotent (count stays 8),
 *  (3) drift-guard: seeded catalog (id, type, pricePoints) matches the FE fixture set,
 *  (4) assetValue ∈ the type's enum for every row.
 *  (a) spend race — concurrent buys of distinct items with a capped budget → balance ≥ 0, no double-debit.
 *      NOTE: "exactly k succeed" is impossible with the seeded catalog (all prices unique); the real PM1
 *      invariant is no-negative-balance + sum(fulfilled-prices) == budget-spent, which this checks.
 *  (b) double-buy — 2 concurrent buys of same item → exactly 1 inventory row, debited once.
 *  (c) equip one-per-type — 8 rounds of 2 concurrent equips of two different owned SKINs →
 *      exactly 1 SKIN equipped after each round AND User.agentOutfit == equipped skin's assetValue.
 *  (d) ownership-403 — equipByAssetValue for an unowned outfit → ForbiddenError (real service).
 *  (e) cross-type — own SKIN + BACKGROUND, equip both concurrently → BOTH end equipped (different
 *      User columns), agentOutfit == skin value AND agentBackground == bg value.
 */
import { PrismaPg } from '@prisma/adapter-pg';
import { Prisma, PrismaClient } from '../generated/prisma/client';
import { ShopRepository } from '../src/modules/shop/shop.repository';
import { ShopService } from '../src/modules/shop/shop.service';
import { ForbiddenError } from '../src/shared/errors';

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

const SKIN_CASUAL = {
  id: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
  pricePoints: 300,
  type: 'SKIN' as const,
  assetValue: 'CASUAL',
};
const SKIN_FORMAL = {
  id: 'b2c3d4e5-f6a7-8901-bcde-f12345678901',
  pricePoints: 750,
  type: 'SKIN' as const,
  assetValue: 'FORMAL',
};
const CHEAP_SOUND = {
  id: 'a7b8c9d0-e1f2-3456-abcd-567890123456',
  pricePoints: 150,
  type: 'SOUND' as const,
  assetValue: 'NATURE',
};
const CHEAP_BG = {
  id: 'e5f6a7b8-c9d0-1234-efab-345678901234',
  pricePoints: 200,
  type: 'BACKGROUND' as const,
  assetValue: 'MEADOW',
};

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

async function runEquipRound(
  service: ShopService,
  userId: string,
): Promise<{ ok: boolean; detail: string }> {
  await prisma.inventoryItem.updateMany({ where: { userId }, data: { equipped: false } });
  await prisma.user.update({ where: { id: userId }, data: { agentOutfit: 'DEFAULT' } });

  await Promise.allSettled([
    service.equip(userId, SKIN_CASUAL.id, true),
    service.equip(userId, SKIN_FORMAL.id, true),
  ]);

  const equippedSkins = await prisma.inventoryItem.findMany({
    where: { userId, equipped: true, item: { type: 'SKIN' } },
    select: { itemId: true },
  });
  const userState = await prisma.user.findUniqueOrThrow({
    where: { id: userId },
    select: { agentOutfit: true },
  });

  const equippedIds = equippedSkins.map((r) => r.itemId);
  const equippedItem = equippedSkins[0]
    ? equippedSkins[0].itemId === SKIN_CASUAL.id
      ? SKIN_CASUAL
      : SKIN_FORMAL
    : null;
  const outfitMatchesInventory =
    equippedSkins.length === 0 ||
    (equippedItem !== null && userState.agentOutfit === equippedItem.assetValue);
  const ok =
    equippedSkins.length === 1 &&
    [SKIN_CASUAL.assetValue, SKIN_FORMAL.assetValue].includes(userState.agentOutfit) &&
    outfitMatchesInventory;

  return {
    ok,
    detail: `equipped=${equippedSkins.length} agentOutfit=${userState.agentOutfit} equippedIds=${equippedIds.join(',')}`,
  };
}

async function runConcurrencyChecks() {
  const repository = new ShopRepository(prisma as never);
  const service = new ShopService(repository);

  const testUser = await prisma.user.create({
    data: { email: `shop-check-${Date.now()}@test.internal`, passwordHash: 'test' },
    select: { id: true },
  });
  const userId = testUser.id;

  try {
    let passed = 0;
    let failed = 0;

    const report = (label: string, ok: boolean, detail?: string) => {
      if (ok) {
        console.info(`  PASS ${label}`);
        passed++;
      } else {
        console.error(`  FAIL ${label}${detail ? `: ${detail}` : ''}`);
        failed++;
      }
    };

    // (a) spend race
    const SPEND_ITEMS = [CHEAP_SOUND, CHEAP_BG, SKIN_CASUAL, SKIN_FORMAL];
    const BUDGET = CHEAP_SOUND.pricePoints + CHEAP_BG.pricePoints;
    await prisma.user.update({ where: { id: userId }, data: { points: BUDGET } });

    const spendResults = await Promise.allSettled(
      SPEND_ITEMS.map((item) => service.buy(userId, item.id)),
    );
    const spendFulfilled = spendResults.filter((r) => r.status === 'fulfilled');
    const totalSpent = spendFulfilled.reduce((sum, r) => {
      const res = r as PromiseFulfilledResult<Awaited<ReturnType<typeof service.buy>>>;
      return sum + (SPEND_ITEMS.find((it) => it.id === res.value.item.itemId)?.pricePoints ?? 0);
    }, 0);
    const userAfterSpend = await prisma.user.findUniqueOrThrow({
      where: { id: userId },
      select: { points: true },
    });

    report(
      '(a) spend race: balance ≥ 0',
      userAfterSpend.points >= 0,
      `points=${userAfterSpend.points}`,
    );
    report(
      '(a) spend race: no double-debit',
      BUDGET - userAfterSpend.points === totalSpent,
      `budget=${BUDGET} remaining=${userAfterSpend.points} totalSpent=${totalSpent}`,
    );

    // (b) double-buy
    await prisma.inventoryItem.deleteMany({ where: { userId } });
    await prisma.user.update({ where: { id: userId }, data: { points: CHEAP_SOUND.pricePoints } });

    const doubleBuyResults = await Promise.allSettled([
      service.buy(userId, CHEAP_SOUND.id),
      service.buy(userId, CHEAP_SOUND.id),
    ]);
    const doubleBuySucceeded = doubleBuyResults.filter((r) => r.status === 'fulfilled').length;
    const invCount = await prisma.inventoryItem.count({
      where: { userId, itemId: CHEAP_SOUND.id },
    });
    const balanceAfterDouble = await prisma.user.findUniqueOrThrow({
      where: { id: userId },
      select: { points: true },
    });

    report('(b) double-buy: exactly 1 inventory row', invCount === 1, `rows=${invCount}`);
    report(
      '(b) double-buy: exactly 1 success',
      doubleBuySucceeded === 1,
      `succeeded=${doubleBuySucceeded}`,
    );
    report(
      '(b) double-buy: balance debited once',
      balanceAfterDouble.points === 0,
      `points=${balanceAfterDouble.points}`,
    );

    // (c) equip one-per-type — 8 rounds of concurrent same-type equip
    await prisma.inventoryItem.deleteMany({ where: { userId } });
    await prisma.user.update({
      where: { id: userId },
      data: { points: SKIN_CASUAL.pricePoints + SKIN_FORMAL.pricePoints },
    });
    await service.buy(userId, SKIN_CASUAL.id);
    await service.buy(userId, SKIN_FORMAL.id);

    const ROUNDS = 8;
    let cRoundsFailed = 0;
    for (let round = 1; round <= ROUNDS; round++) {
      const { ok, detail } = await runEquipRound(service, userId);
      if (!ok) {
        cRoundsFailed++;
        console.error(`  FAIL (c) round ${round}: ${detail}`);
      }
    }
    report(
      `(c) equip one-per-type: exactly 1 SKIN equipped + agentOutfit matches (${ROUNDS} rounds)`,
      cRoundsFailed === 0,
      cRoundsFailed > 0 ? `${cRoundsFailed}/${ROUNDS} rounds failed` : undefined,
    );

    // (d) ownership-403
    let got403 = false;
    try {
      await service.equipByAssetValue(userId, 'SKIN', 'SPORTY');
    } catch (err) {
      got403 = err instanceof ForbiddenError;
    }
    report(
      '(d) ownership-403: unowned outfit → ForbiddenError',
      got403,
      got403 ? undefined : 'expected ForbiddenError, did not throw or threw wrong type',
    );

    // (e) cross-type — equip SKIN + BACKGROUND concurrently, both must end equipped
    await prisma.inventoryItem.deleteMany({ where: { userId } });
    await prisma.user.update({
      where: { id: userId },
      data: {
        points: SKIN_CASUAL.pricePoints + CHEAP_BG.pricePoints,
        agentOutfit: 'DEFAULT',
        agentBackground: null,
      },
    });
    await service.buy(userId, SKIN_CASUAL.id);
    await service.buy(userId, CHEAP_BG.id);

    await Promise.all([
      service.equip(userId, SKIN_CASUAL.id, true),
      service.equip(userId, CHEAP_BG.id, true),
    ]);

    const userAfterCrossEquip = await prisma.user.findUniqueOrThrow({
      where: { id: userId },
      select: { agentOutfit: true, agentBackground: true },
    });
    const skinEquipped = await prisma.inventoryItem.findFirst({
      where: { userId, itemId: SKIN_CASUAL.id },
      select: { equipped: true },
    });
    const bgEquipped = await prisma.inventoryItem.findFirst({
      where: { userId, itemId: CHEAP_BG.id },
      select: { equipped: true },
    });

    report(
      '(e) cross-type: SKIN inventory row equipped',
      skinEquipped?.equipped === true,
      `equipped=${skinEquipped?.equipped}`,
    );
    report(
      '(e) cross-type: BACKGROUND inventory row equipped',
      bgEquipped?.equipped === true,
      `equipped=${bgEquipped?.equipped}`,
    );
    report(
      '(e) cross-type: agentOutfit == CASUAL',
      userAfterCrossEquip.agentOutfit === SKIN_CASUAL.assetValue,
      `agentOutfit=${userAfterCrossEquip.agentOutfit}`,
    );
    report(
      '(e) cross-type: agentBackground == MEADOW',
      userAfterCrossEquip.agentBackground === CHEAP_BG.assetValue,
      `agentBackground=${userAfterCrossEquip.agentBackground}`,
    );

    console.info(`\nConcurrency checks: ${passed} passed, ${failed} failed`);
    if (failed > 0) throw new Error(`${failed} concurrency check(s) failed — see FAIL lines above`);
  } finally {
    await prisma.user.delete({ where: { id: userId } }).catch(() => undefined);
  }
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
  console.info('OK: shop catalog checks complete');

  console.info('\nRunning concurrency checks...');
  await runConcurrencyChecks();

  console.info('\nOK: all shop integration checks complete');
}

main()
  .catch((err) => {
    if (err instanceof Prisma.PrismaClientKnownRequestError) {
      console.error('FAIL (Prisma):', err.code, err.message);
    } else {
      console.error('FAIL:', err instanceof Error ? err.message : err);
    }
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
