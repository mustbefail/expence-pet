import Fastify from 'fastify';
import { describe, expect, it } from 'vitest';

describe('health check', () => {
  it('GET /health returns 200', async () => {
    const app = Fastify();
    app.get('/health', async () => ({ status: 'ok' }));

    const response = await app.inject({ method: 'GET', url: '/health' });
    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual({ status: 'ok' });

    await app.close();
  });
});
