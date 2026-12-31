import { Pool } from 'pg';
import { readFileSync } from 'fs';
import { resolve } from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

interface Migration {
  id: string;
  name: string;
  executed_at: string;
}

async function ensureMigrationsTable(pool: Pool) {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS _migrations (
      id SERIAL PRIMARY KEY,
      name VARCHAR(255) NOT NULL UNIQUE,
      executed_at TIMESTAMP NOT NULL DEFAULT NOW()
    );
  `);
}

async function getMigrations(pool: Pool): Promise<Migration[]> {
  const result = await pool.query('SELECT name FROM _migrations ORDER BY name');
  return result.rows;
}

async function recordMigration(pool: Pool, name: string) {
  await pool.query('INSERT INTO _migrations (name) VALUES ($1)', [name]);
}

export async function runMigrations(pool: Pool) {
  try {
    console.log('⏳ Running migrations...');
    
    // Ensure migrations table exists
    await ensureMigrationsTable(pool);
    
    // Get list of already-executed migrations
    const executed = await getMigrations(pool);
    const executedNames = new Set(executed.map((m) => m.name));
    
    // Define migrations in order
    const migrations = [
      { name: '0001_init', file: 'migrations/0001_init.sql' },
      { name: '0002_fix_pattern_category_enum', file: 'migrations/0002_fix_pattern_category_enum.sql' },
      { name: '0003_add_styling_settings', file: 'migrations/0003_add_styling_settings.sql' },
    ];
    
    // Run each migration that hasn't been executed yet
    for (const migration of migrations) {
      if (executedNames.has(migration.name)) {
        console.log(`⏭️  Already applied: ${migration.name}`);
        continue;
      }
      
      try {
        console.log(`Running migration: ${migration.name}`);
        const sql = readFileSync(resolve(__dirname, migration.file), 'utf-8');
        
        // Execute migration as one complete statement to preserve DO blocks
        // The migration file should already be properly formatted
        await pool.query(sql);
        
        // Record this migration as executed
        await recordMigration(pool, migration.name);
        console.log(`✅ Applied: ${migration.name}`);
      } catch (error) {
        console.error(`❌ Migration failed: ${migration.name}`);
        throw error;
      }
    }
    
    console.log('✅ All migrations completed');
  } catch (error) {
    console.error('❌ Migration process failed:', error);
    throw error;
  }
}

export async function rollbackMigration(pool: Pool, name: string) {
  try {
    console.log(`Rolling back: ${name}`);
    const rollbackFile = `migrations/${name}.rollback.sql`;
    const sql = readFileSync(resolve(__dirname, rollbackFile), 'utf-8');
    
    const statements = sql.split(';\n').filter(s => s.trim().length > 0);
    for (const statement of statements) {
      if (statement.trim()) {
        await pool.query(statement + ';');
      }
    }
    
    // Remove from migrations table
    await pool.query('DELETE FROM _migrations WHERE name = $1', [name]);
    console.log(`✅ Rolled back: ${name}`);
  } catch (error) {
    const rollbackError = error as { message?: string };
    console.error(`❌ Rollback failed: ${name}`, rollbackError.message);
    throw error;
  }
}
