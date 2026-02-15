import { buildApp } from './app';
import { env } from './config/env';

async function main() {
  const app = await buildApp();

  await app.listen({ port: env.PORT, host: '0.0.0.0' });
  // biome-ignore lint/suspicious/noConsole: dev logging
  console.log(`🚀 Server running on http://localhost:${env.PORT}`);
}

main().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
