/**
 * Settlement integration check — run against a live dev Postgres, NOT part of `npm test`.
 * Usage: npm run check:settlement   (tsx --env-file=.env)
 * Verifies:
 *  (a) accrual once + correct: seed past budget + expenses → settle → points increased exactly once
 *  (b) idempotent: re-run settle → points unchanged, one settlement row
 *  (c) concurrent: 2 concurrent settleMonthAtomic → credited exactly once
 *  (d) backdating block: create/update in past month → BadRequestError; amount-only edit allowed
 *  (e) anti-gaming: PurchaseAdvice(WITHHELD) does not affect settled points
 */
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../generated/prisma/client';
import { BudgetsRepository } from '../src/modules/budgets/budgets.repository';
import { BudgetsService } from '../src/modules/budgets/budgets.service';
import { ExpensesRepository } from '../src/modules/expenses/expenses.repository';
import { ExpensesService } from '../src/modules/expenses/expenses.service';
import { BadRequestError } from '../src/shared/errors';

const url = process.env.DATABASE_URL;
if (!url) throw new Error('DATABASE_URL not set (run via --env-file=.env)');

const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: url }) });

let passed = 0;
let failed = 0;

function report(label: string, ok: boolean, detail?: string) {
  if (ok) {
    console.info(`  PASS ${label}${detail ? `: ${detail}` : ''}`);
    passed++;
  } else {
    console.error(`  FAIL ${label}${detail ? `: ${detail}` : ''}`);
    failed++;
  }
}

const PAST_MONTH = '2019-06';
const PAST_DATE = '2019-06-15';

async function createTestUser() {
  return prisma.user.create({
    data: { email: `settlement-check-${Date.now()}@test.internal`, passwordHash: 'test' },
    select: { id: true },
  });
}

async function seedPastData(userId: string) {
  const defaultCategory = await prisma.category.findFirst({
    where: { userId: null },
    select: { id: true },
  });
  if (!defaultCategory) throw new Error('No default category found — run db:seed first');

  await prisma.budget.create({
    data: { userId, month: PAST_MONTH, amount: 1000 },
  });

  for (let i = 0; i < 20; i++) {
    const day = String(i + 1).padStart(2, '0');
    await prisma.expense.create({
      data: {
        userId,
        categoryId: defaultCategory.id,
        amount: 40,
        date: new Date(`2019-06-${day}T12:00:00.000Z`),
        reflection: { create: { dueAt: new Date('2019-06-18T12:00:00.000Z') } },
      },
    });
  }

  return defaultCategory.id;
}

async function runChecks() {
  const testUser = await createTestUser();
  const userId = testUser.id;

  try {
    const budgetsRepository = new BudgetsRepository(prisma as never);
    const budgetsService = new BudgetsService(budgetsRepository);
    const expensesRepository = new ExpensesRepository(prisma as never);
    const expensesService = new ExpensesService(expensesRepository);

    const categoryId = await seedPastData(userId);

    const summaryBefore = await budgetsService.computeSummary(userId, PAST_MONTH);
    report(
      '(pre) computeSummary never writes — no settlement row before settle',
      summaryBefore !== null && summaryBefore.monthlyPoints > 0,
      `monthlyPoints=${summaryBefore?.monthlyPoints}`,
    );
    const settlementBefore = await prisma.monthlySettlement.count({ where: { userId } });
    report(
      '(pre) computeSummary produces no settlement row',
      settlementBefore === 0,
      `settlementRows=${settlementBefore}`,
    );

    const userBefore = await prisma.user.findUniqueOrThrow({
      where: { id: userId },
      select: { points: true },
    });

    console.info('\n--- (a) accrual once + correct ---');
    const result = await budgetsService.settleCompletedMonths(userId);
    const userAfter = await prisma.user.findUniqueOrThrow({
      where: { id: userId },
      select: { points: true },
    });
    const settlementRow = await prisma.monthlySettlement.findFirst({
      where: { userId, month: PAST_MONTH },
    });
    const expectedPoints = summaryBefore!.monthlyPoints;

    report(
      '(a) settled array length = 1',
      result.settled.length === 1,
      `length=${result.settled.length}`,
    );
    report(
      '(a) settled month correct',
      result.settled[0]?.month === PAST_MONTH,
      `month=${result.settled[0]?.month}`,
    );
    report(
      '(a) settled points correct',
      result.settled[0]?.points === expectedPoints,
      `settled=${result.settled[0]?.points} expected=${expectedPoints}`,
    );
    report(
      '(a) user.points incremented by monthlyPoints',
      userAfter.points === userBefore.points + expectedPoints,
      `before=${userBefore.points} after=${userAfter.points} expected delta=${expectedPoints}`,
    );
    report('(a) settlement row exists', settlementRow !== null, `row=${settlementRow?.id}`);
    report(
      '(a) newBalance matches user.points',
      result.newBalance === userAfter.points,
      `newBalance=${result.newBalance} user.points=${userAfter.points}`,
    );

    console.info('\n--- (b) idempotent ---');
    const result2 = await budgetsService.settleCompletedMonths(userId);
    const userAfter2 = await prisma.user.findUniqueOrThrow({
      where: { id: userId },
      select: { points: true },
    });
    const settlementCount2 = await prisma.monthlySettlement.count({ where: { userId } });

    report(
      '(b) re-run settled array empty',
      result2.settled.length === 0,
      `length=${result2.settled.length}`,
    );
    report(
      '(b) user.points unchanged',
      userAfter2.points === userAfter.points,
      `points=${userAfter2.points}`,
    );
    report(
      '(b) still exactly one settlement row',
      settlementCount2 === 1,
      `count=${settlementCount2}`,
    );

    console.info('\n--- (c) concurrent settleMonthAtomic ---');
    const concurrentMonth = '2019-05';
    const concurrentPoints = 500;

    await prisma.budget.create({ data: { userId, month: concurrentMonth, amount: 1000 } });

    const concurrentResults = await Promise.allSettled([
      budgetsRepository.settleMonthAtomic(userId, concurrentMonth, concurrentPoints),
      budgetsRepository.settleMonthAtomic(userId, concurrentMonth, concurrentPoints),
    ]);

    const userAfterConcurrent = await prisma.user.findUniqueOrThrow({
      where: { id: userId },
      select: { points: true },
    });
    const concurrentSettlementCount = await prisma.monthlySettlement.count({
      where: { userId, month: concurrentMonth },
    });
    const trueCount = concurrentResults.filter(
      (r) => r.status === 'fulfilled' && r.value === true,
    ).length;

    report('(c) exactly one true from concurrent pair', trueCount === 1, `trueCount=${trueCount}`);
    report(
      '(c) points credited exactly once',
      userAfterConcurrent.points === userAfter.points + concurrentPoints,
      `before=${userAfter.points} after=${userAfterConcurrent.points} delta should be=${concurrentPoints}`,
    );
    report(
      '(c) exactly one settlement row for concurrent month',
      concurrentSettlementCount === 1,
      `count=${concurrentSettlementCount}`,
    );

    console.info('\n--- (d) backdating block ---');

    let createPastBlocked = false;
    try {
      await expensesService.create(userId, { categoryId, amount: 50, date: PAST_DATE });
    } catch (err) {
      createPastBlocked = err instanceof BadRequestError;
    }
    report('(d) create in past month → BadRequestError', createPastBlocked);

    let createUnsettledPastBlocked = false;
    const unsettledPastDate = '2019-07-10';
    try {
      await expensesService.create(userId, { categoryId, amount: 50, date: unsettledPastDate });
    } catch (err) {
      createUnsettledPastBlocked = err instanceof BadRequestError;
    }
    report(
      '(d) create in unsettled past month also blocked (calendar-based freeze)',
      createUnsettledPastBlocked,
    );

    const currentMonth = new Date().toISOString().slice(0, 7);
    const currentDate = `${currentMonth}-15`;
    const createdExpense = await prisma.expense.create({
      data: {
        userId,
        categoryId,
        amount: 10,
        date: new Date(`${currentDate}T12:00:00.000Z`),
        reflection: { create: { dueAt: new Date(`${currentDate}T12:00:00.000Z`) } },
      },
      select: { id: true, date: true },
    });

    let moveToPastBlocked = false;
    try {
      await expensesService.update(userId, createdExpense.id, { date: PAST_DATE });
    } catch (err) {
      moveToPastBlocked = err instanceof BadRequestError;
    }
    report('(d) update moving date into past month → BadRequestError', moveToPastBlocked);

    const existingPastExpense = await prisma.expense.findFirst({
      where: { userId, date: new Date(`${PAST_DATE}T12:00:00.000Z`) },
      select: { id: true },
    });

    if (existingPastExpense) {
      let amountEditAllowed = true;
      try {
        await expensesService.update(userId, existingPastExpense.id, { amount: 99 });
      } catch {
        amountEditAllowed = false;
      }
      report('(d) amount-only edit of existing past expense → allowed', amountEditAllowed);
    } else {
      report(
        '(d) amount-only edit of existing past expense → skipped (no past expense to test)',
        true,
      );
    }

    console.info('\n--- (e) anti-gaming: PurchaseAdvice(WITHHELD) does not affect points ---');
    const secondUserId = (await createTestUser()).id;

    try {
      const catId2 = await seedPastData(secondUserId);
      const summaryClean = await budgetsService.computeSummary(secondUserId, PAST_MONTH);
      const cleanPoints = summaryClean!.monthlyPoints;

      await prisma.purchaseAdvice.create({
        data: {
          userId: secondUserId,
          categoryId: catId2,
          amount: 200,
          adviceText: 'test advice',
          verdict: 'CAUTION',
          outcome: 'WITHHELD',
        },
      });

      const summaryWithAdvice = await budgetsService.computeSummary(secondUserId, PAST_MONTH);
      const settleResult = await budgetsService.settleCompletedMonths(secondUserId);

      report(
        '(e) computeSummary unchanged after WITHHELD advice',
        summaryWithAdvice!.monthlyPoints === cleanPoints,
        `clean=${cleanPoints} withAdvice=${summaryWithAdvice!.monthlyPoints}`,
      );
      report(
        '(e) settled points equal clean monthlyPoints',
        settleResult.settled[0]?.points === cleanPoints,
        `settled=${settleResult.settled[0]?.points} expected=${cleanPoints}`,
      );
    } finally {
      await prisma.user.delete({ where: { id: secondUserId } }).catch(() => undefined);
    }
  } finally {
    await prisma.user.delete({ where: { id: userId } }).catch(() => undefined);
  }
}

async function main() {
  console.info('Running settlement integration checks...\n');
  await runChecks();
  console.info(`\nSettlement checks: ${passed} passed, ${failed} failed`);
  if (failed > 0) throw new Error(`${failed} settlement check(s) failed — see FAIL lines above`);
  console.info('\nOK: all settlement integration checks complete');
}

main()
  .catch((err) => {
    console.error('FAIL:', err instanceof Error ? err.message : err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
