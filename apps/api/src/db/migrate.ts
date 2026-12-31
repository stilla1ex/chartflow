import { Pool } from 'pg';
import { readFileSync } from 'fs';
import { resolve } from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

async function runMigrations() {
  const pool = new Pool({
    connectionString: process.env.DATABASE_URL || 'postgresql://postgres:chartflow_dev@localhost:5432/chartflow',
  });

  try {
    console.log('⏳ Running migrations...');
    
    // Read and execute the migration SQL
    const migrationSql = readFileSync(resolve(__dirname, './migrations/0001_init.sql'), 'utf-8');
    
    // Split by semicolon and execute each statement
    const statements = migrationSql
      .split(';')
      .map(s => s.trim())
      .filter(s => s.length > 0 && !s.startsWith('--'));
    
    for (const statement of statements) {
      try {
        await pool.query(statement);
        console.log('✅', statement.substring(0, 50) + '...');
      } catch (error: any) {
        // Some errors are OK (like trying to create a type that already exists)
        if (error.code === '42P07' || error.code === '42710') {
          console.log('ℹ️  Already exists:', statement.substring(0, 50) + '...');
        } else {
          console.error('❌', error.message);
        }
      }
    }
    
    console.log('✅ Migrations complete');
  } catch (error) {
    console.error('❌ Migration failed:', error);
    throw error;
  } finally {
    await pool.end();
  }
}

runMigrations().catch(console.error);
