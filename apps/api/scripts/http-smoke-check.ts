/**
 * HTTP smoke check — exercises the real Fastify request lifecycle (content-type parser +
 * error handler) that service-level integration checks bypass by calling services directly.
 * Run against a live dev Postgres, NOT part of `npm test`.
 * Usage: npm run check:http
 *
 * Guards the no-body-POST regression: the web client used to send `Content-Type: application/json`
 * with an empty body on no-body POSTs, tripping FST_ERR_CTP_EMPTY_JSON_BODY, which the error
 * handler then masked as 500. Fixes: web omits Content-Type when there is no body; error handler
 * passes through 4xx FastifyError status codes instead of collapsing them to 500.
 *
 *  (1) no-body POST /budgets/settle, no Content-Type (the fixed-client path) → 200
 *  (2) empty body WITH Content-Type: application/json → 400, not 500 (error-handler passthrough)
 *  (3) same empty-body+json probe on /ai/observations/decay → 400, not 500
 *      (uses the error path on purpose: decayWeights() is a global mutation, so the parser must
 *       reject before the handler runs — no dev-data side effect)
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

    const settle = await app.inject({ method: 'POST', url: '/budgets/settle', headers: auth });
    report(
      '(1) no-body POST /budgets/settle (no Content-Type) → 200',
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
      '(2) empty body + JSON Content-Type → 400 (not 500)',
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
      '(3) /ai/observations/decay empty body + JSON Content-Type → 400 (not 500)',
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
