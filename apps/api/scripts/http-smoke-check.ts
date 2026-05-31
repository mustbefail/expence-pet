/**
 * HTTP smoke check — exercises the real Fastify request lifecycle (content-type parser, route
 * validation, and RESPONSE serialization) that service-level integration checks bypass by calling
 * services directly. Run against a live dev Postgres, NOT part of `npm test`.
 * Usage: npm run check:http
 *
 * Guards two classes of HTTP-layer bug that service checks cannot see:
 *  - no-body POST: the web client used to always send `Content-Type: application/json`, tripping
 *    FST_ERR_CTP_EMPTY_JSON_BODY, which the error handler then masked as 500.
 *  - response serialization: a response Zod schema rejecting real DB data (e.g. shop item ids that
 *    were not valid RFC-4122 UUIDs) → FST_ERR_RESPONSE_SERIALIZATION → 500.
 *
 *  (1) GET /shop/items → 200 (catalog serializes) + every item individually via /shop/items/:id
 *  (2) GET /shop/inventory → 200
 *  (3) params-free GET sweep → never 500 (response-serialization guard for the read surface)
 *  (4) no-body POST /budgets/settle, no Content-Type (the fixed-client path) → 200
 *  (5) empty body WITH Content-Type: application/json → 400, not 500 (error-handler passthrough);
 *      probed on /budgets/settle and /ai/observations/decay (error path avoids the global
 *      decayWeights() mutation)
 */
import { buildApp } from '../src/app';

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

const PARAMS_FREE_GETS = [
  '/shop/items',
  '/shop/inventory',
  '/categories/all',
  '/budgets',
  '/agent',
  '/ai/observations',
  '/user',
];

async function main() {
  console.info('Running HTTP smoke checks...\n');

  const app = await buildApp({ logger: false });
  await app.ready();

  const email = `http-smoke-${process.pid}-${process.hrtime.bigint()}@test.internal`;
  const password = 'Sm0ke!Test123';

  try {
    const reg = await app.inject({
      method: 'POST',
      url: '/auth/register',
      payload: { email, password },
    });
    report('register → 201', reg.statusCode === 201, `status=${reg.statusCode}`);
    const accessToken = reg.json().accessToken as string;
    const auth = { authorization: `Bearer ${accessToken}` };

    console.info('\n--- response serialization (read surface) ---');

    const items = await app.inject({ method: 'GET', url: '/shop/items', headers: auth });
    report(
      '(1) GET /shop/items → 200',
      items.statusCode === 200,
      `status=${items.statusCode} body=${items.body.slice(0, 160)}`,
    );

    const itemIds: string[] =
      items.statusCode === 200 ? items.json().items.map((i: { id: string }) => i.id) : [];
    const singleResults = await Promise.all(
      itemIds.map((id) => app.inject({ method: 'GET', url: `/shop/items/${id}`, headers: auth })),
    );
    const allSingleOk = singleResults.every((r) => r.statusCode === 200);
    const firstBad = singleResults.find((r) => r.statusCode !== 200);
    report(
      `(1) GET /shop/items/:id → 200 for all ${itemIds.length} catalog ids`,
      itemIds.length > 0 && allSingleOk,
      firstBad
        ? `first non-200 status=${firstBad.statusCode} body=${firstBad.body.slice(0, 120)}`
        : `count=${itemIds.length}`,
    );

    const inventory = await app.inject({ method: 'GET', url: '/shop/inventory', headers: auth });
    report(
      '(2) GET /shop/inventory → 200',
      inventory.statusCode === 200,
      `status=${inventory.statusCode}`,
    );

    console.info('\n--- params-free GET sweep (never 500) ---');
    for (const url of PARAMS_FREE_GETS) {
      const res = await app.inject({ method: 'GET', url, headers: auth });
      report(
        `(3) GET ${url} → not 500`,
        res.statusCode !== 500,
        `status=${res.statusCode}${res.statusCode === 500 ? ` body=${res.body.slice(0, 160)}` : ''}`,
      );
    }

    console.info('\n--- no-body POST / error-handler ---');

    const settle = await app.inject({ method: 'POST', url: '/budgets/settle', headers: auth });
    report(
      '(4) no-body POST /budgets/settle (no Content-Type) → 200',
      settle.statusCode === 200,
      `status=${settle.statusCode} body=${settle.body.slice(0, 160)}`,
    );

    const settleEmptyJson = await app.inject({
      method: 'POST',
      url: '/budgets/settle',
      headers: { ...auth, 'content-type': 'application/json' },
      payload: '',
    });
    report(
      '(5) /budgets/settle empty body + JSON Content-Type → 400 (not 500)',
      settleEmptyJson.statusCode === 400,
      `status=${settleEmptyJson.statusCode} body=${settleEmptyJson.body.slice(0, 160)}`,
    );

    const decayEmptyJson = await app.inject({
      method: 'POST',
      url: '/ai/observations/decay',
      headers: { ...auth, 'content-type': 'application/json' },
      payload: '',
    });
    report(
      '(5) /ai/observations/decay empty body + JSON Content-Type → 400 (not 500)',
      decayEmptyJson.statusCode === 400,
      `status=${decayEmptyJson.statusCode} body=${decayEmptyJson.body.slice(0, 160)}`,
    );
  } finally {
    await app.prisma.user.delete({ where: { email } }).catch(() => undefined);
    await app.close();
  }

  console.info(`\nHTTP smoke checks: ${passed} passed, ${failed} failed`);
  if (failed > 0) throw new Error(`${failed} HTTP smoke check(s) failed — see FAIL lines above`);
  console.info('\nOK: all HTTP smoke checks complete');
}

main().catch((err) => {
  console.error('FAIL:', err instanceof Error ? err.message : err);
  process.exit(1);
});
