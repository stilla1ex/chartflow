import { fileURLToPath } from 'url';
import { dirname, resolve } from 'path';

// Load .env from project root
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const envPath = resolve(__dirname, '../../../.env.local');

try {
  const { config: loadEnv } = await import('dotenv');
  loadEnv({ path: envPath });
} catch {
  // dotenv might not be installed yet
}

import { config } from './config';
import { initDb, closeDb, getDb } from './db/client';
import { logger } from './utils/logger';
import { createApp } from './appFactory';

async function main() {
  logger.info(`Starting ChartFlow API (${config.NODE_ENV})`);
  
  // Initialize database
  try {
    await initDb();
  } catch (error) {
    logger.error('Failed to initialize database', error);
    process.exit(1);
  }
  
  // Create Fastify app with the initialized database
  const db = getDb();
  const app = await createApp(db);
  
  // Start server
  try {
    await app.listen({ port: config.PORT, host: '0.0.0.0' });
    logger.success(`API listening on http://localhost:${config.PORT}`);
    logger.info(`CORS origin: ${config.CORS_ORIGIN}`);
    logger.info(`Environment: ${config.NODE_ENV}`);
  } catch (err) {
    logger.error('Failed to start server', err);
    await closeDb();
    process.exit(1);
  }
  
  // Graceful shutdown
  const signals = ['SIGTERM', 'SIGINT'];
  for (const signal of signals) {
    process.on(signal, async () => {
      logger.info(`Received ${signal}, shutting down...`);
      await app.close();
      await closeDb();
      process.exit(0);
    });
  }
}

main().catch((error) => {
  logger.error('Fatal error', error);
  process.exit(1);
});
