import { beforeAll, afterAll } from 'vitest';
import { Pool } from 'pg';
import { fileURLToPath } from 'url';
import { dirname, resolve } from 'path';
import { runMigrations } from '../src/db/migrations';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load .env.local
const envPath = resolve(__dirname, '../../.env.local');

try {
  const { config: loadEnv } = await import('dotenv');
  loadEnv({ path: envPath });
} catch (e) {
  // dotenv might not be installed in test context
}

// Test database configuration
const TEST_DB_NAME = 'chartflow_test';
const TEST_DATABASE_URL = process.env.TEST_DATABASE_URL || `postgresql://postgres:chartflow_dev@localhost:5432/${TEST_DB_NAME}`;

// Safety check: refuse to run tests unless database name ends with _test
if (!TEST_DATABASE_URL.includes('_test')) {
  throw new Error(
    `❌ SAFETY CHECK FAILED: Test database must end with "_test". ` +
    `Got: ${TEST_DATABASE_URL}. ` +
    `This prevents accidentally running tests against the production database.`
  );
}

let testPool: Pool | null = null;

export async function getTestDb(): Promise<Pool> {
  if (testPool) {
    return testPool;
  }

  testPool = new Pool({
    connectionString: TEST_DATABASE_URL,
  });

  return testPool;
}

export async function cleanupTestDb() {
  if (testPool) {
    await testPool.end();
    testPool = null;
  }
}

export async function resetTestDb() {
  const pool = await getTestDb();

  try {
    // Drop schema completely to reset state - force cascade
    await pool.query(`
      DROP SCHEMA IF EXISTS public CASCADE;
      CREATE SCHEMA public;
      GRANT ALL ON SCHEMA public TO postgres;
      GRANT ALL ON SCHEMA public TO public;
    `);
  } catch (error: any) {
    if (!error.message.includes('does not exist')) {
      throw error;
    }
  }
}

beforeAll(async () => {
  // Create test database
  const mainDbUrl = process.env.DATABASE_URL || `postgresql://postgres:chartflow_dev@localhost:5432/chartflow`;
  const postgresUrl = mainDbUrl.replace(/\/[^/]*$/, `/postgres`);
  
  const adminPool = new Pool({ connectionString: postgresUrl });

  try {
    const dbCheck = await adminPool.query(
      `SELECT 1 FROM pg_database WHERE datname = $1`,
      [TEST_DB_NAME]
    );
    
    if (dbCheck.rows.length > 0) {
      console.log(`Test database ${TEST_DB_NAME} already exists, dropping...`);
      await adminPool.query(`DROP DATABASE IF EXISTS ${TEST_DB_NAME};`);
    }
    
    await adminPool.query(`CREATE DATABASE ${TEST_DB_NAME} OWNER postgres;`);
    console.log(`✅ Created test database: ${TEST_DB_NAME}`);
  } catch (error: any) {
    if (error.code === 'ECONNREFUSED') {
      throw new Error(
        `\n❌ Cannot connect to PostgreSQL at localhost:5432\n\n` +
        `   Please start PostgreSQL before running tests:\n\n` +
        `   Windows: Run PowerShell as Administrator, then:\n` +
        `            Start-Service postgresql-x64-17\n\n` +
        `   Docker:  docker compose up -d\n\n` +
        `   Original error: ${error.message}`
      );
    }
    console.warn('Database creation note:', error.message.substring(0, 100));
  } finally {
    await adminPool.end();
  }

  // Reset and run migrations using the real migration system
  await resetTestDb();

  const pool = await getTestDb();
  
  try {
    console.log('⏳ Running real migrations via runMigrations()...');
    await runMigrations(pool);
    console.log('✅ Migrations applied successfully');
  } catch (error: any) {
    console.error('❌ Migrations failed:', error.message);
    throw error;
  }
}, 30000); // Increase timeout to 30s for database setup

afterAll(async () => {
  await cleanupTestDb();
});
