import sqlite from 'better-sqlite3';

const db = sqlite('./chartflow.db');
const projects = db.prepare(`
  SELECT id, title, json_extract(scene, '$.candles') as candles 
  FROM projects 
  WHERE deletedAt IS NULL
`).all();

console.log('Projects in database:');
projects.forEach(p => {
  const candleCount = p.candles ? JSON.parse(p.candles).length : 0;
  console.log(`  ${p.title}: ${candleCount} candles`);
});

db.close();
