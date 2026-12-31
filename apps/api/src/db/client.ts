import { drizzle } from 'drizzle-orm/node-postgres';
import type { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import * as schema from './schema';
import { config } from '../config';
import { runMigrations } from './migrations';

let pool: Pool;
let db: NodePgDatabase<typeof schema>;

export function getDb(): NodePgDatabase<typeof schema> {
  if (!db) {
    throw new Error('Database not initialized. Call initDb() first.');
  }
  return db;
}

// Helper to get db from request (for use in routes)
export function getDbFromRequest(request: { db: NodePgDatabase<typeof schema> }): NodePgDatabase<typeof schema> {
  if (!request.db) {
    throw new Error('Database not available on request. appFactory should have set it via onRequest hook.');
  }
  return request.db;
}

export async function initDb() {
  if (db) {
    return db;
  }

  // In production, skip automatic migrations - must be run manually
  if (config.NODE_ENV === 'production') {
    console.log('⚠️  Production mode: skipping automatic migrations');
    console.log('Run migrations manually with: npm run migrate');
  } else {
    // In development/test, run automatic migrations
    // First, connect to default postgres database to ensure chartflow database exists
    const adminUrl = config.DATABASE_URL.replace('/chartflow', '/postgres');
    const adminPool = new Pool({ connectionString: adminUrl });

    try {
      // Try to create the chartflow database
      await adminPool.query('CREATE DATABASE chartflow;');
      console.log('✅ Created database: chartflow');
    } catch (error) {
      const pgError = error as { code?: string; message?: string };
      if (pgError.code === '42P04') {
        // Database already exists, that's fine
        console.log('ℹ️  Database chartflow already exists');
      } else {
        console.warn('⚠️  Could not create database:', pgError.message);
      }
    }
    
    await adminPool.end();

    // Now connect to the chartflow database to run migrations
    const chartflowPool = new Pool({
      connectionString: config.DATABASE_URL,
    });

    // Run migrations with the chartflow pool
    await runMigrations(chartflowPool);
    
    await chartflowPool.end();
  }

  // Now create the final connection pool for the app
  const pool2 = new Pool({
    connectionString: config.DATABASE_URL,
  });

  // Test connection
  try {
    const result = await pool2.query('SELECT NOW()');
    console.log('✅ Database connected:', result.rows[0]);
  } catch (error) {
    console.error('❌ Database connection failed:', error);
    throw error;
  }

  pool = pool2;
  db = drizzle(pool, { schema }) as NodePgDatabase<typeof schema>;
  return db;
}

export async function closeDb() {
  if (pool) {
    await pool.end();
    console.log('✅ Database connection closed');
  }
}

export { schema };
