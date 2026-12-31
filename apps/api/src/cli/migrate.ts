import { fileURLToPath } from 'url';
import { dirname, resolve } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const envPath = resolve(__dirname, '../../../.env.local');

try {
  const { config: loadEnv } = await import('dotenv');
  loadEnv({ path: envPath });
} catch {
  // dotenv might not be installed yet
}

import { Pool } from 'pg';
import { config } from '../config';
import { runMigrations } from '../db/migrations';
import { logger } from '../utils/logger';

async function main() {
  if (config.NODE_ENV === 'production') {
    logger.error('❌ Migrations must be run manually in production');
    logger.error('Run with: NODE_ENV=production npm run migrate');
    process.exit(1);
  }

  const command = process.argv[2];
  
  if (!command) {
    logger.info('Usage: npm run migrate [command]');
    logger.info('Commands:');
    logger.info('  up      - Run all pending migrations (default)');
    logger.info('  down    - Rollback last migration');
    process.exit(0);
  }

  // Create pool
  const adminUrl = config.DATABASE_URL.replace('/chartflow', '/postgres');
  const adminPool = new Pool({ connectionString: adminUrl });

  try {
    // Ensure database exists
    try {
      await adminPool.query('CREATE DATABASE chartflow;');
      logger.success('Created database: chartflow');
    } catch (error) {
      const pgError = error as { code?: string };
      if (pgError.code !== '42P04') {
        throw error;
      }
      logger.info('Database chartflow already exists');
    }
    await adminPool.end();

    // Connect to chartflow database
    const pool = new Pool({ connectionString: config.DATABASE_URL });

    if (command === 'up') {
      await runMigrations(pool);
    } else if (command === 'down') {
      logger.error('Rollback not yet implemented');
      process.exit(1);
    } else {
      logger.error(`Unknown command: ${command}`);
      process.exit(1);
    }

    await pool.end();
    logger.success('Done');
  } catch (error) {
    logger.error('Migration failed', error);
    process.exit(1);
  }
}

main();
