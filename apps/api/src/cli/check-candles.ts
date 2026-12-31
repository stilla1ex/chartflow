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

import { initDb, closeDb, getDb } from '../db/client';
import { logger } from '../utils/logger';

async function checkCandles() {
  try {
    logger.info('Checking project candle counts...');
    
    await initDb();
    const db = getDb();

    const projects = await db.query.projects.findMany({
      where: (projects, { isNull }) => isNull(projects.deletedAt),
      columns: {
        id: true,
        title: true,
        scene: true,
      },
    });

    console.log('\nProjects in database:');
    projects.forEach((p: any) => {
      const candleCount = p.scene?.candles?.length || 0;
      const drawingCount = p.scene?.drawings?.length || 0;
      console.log(`  ${p.title}:`);
      console.log(`    - ${candleCount} candles`);
      console.log(`    - ${drawingCount} drawings`);
    });
    console.log('');

    logger.success('Check complete');

  } catch (error) {
    logger.error('Check failed', error);
    process.exit(1);
  } finally {
    await closeDb();
  }
}

checkCandles();
