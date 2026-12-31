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

import { initDb, closeDb, getDb, schema } from '../db/client';
import { logger } from '../utils/logger';
import { eq } from 'drizzle-orm';

// Mock projects from dashboard (6 projects) - EXACT SPECIFICATIONS
const mockProjects = [
  { title: 'EUR/USD Liquidity Sweep & MSS Breakdown', ratio: '9:16' as const, duration: 12000, fps: 30, tags: ['forex', 'eurusd', 'liquidity'] },
  { title: 'XAUUSD BOS Continuation', ratio: '9:16' as const, duration: 15000, fps: 60, tags: ['gold', 'xauusd', 'bos'] },
  { title: 'London Session FVG Setup', ratio: '16:9' as const, duration: 24000, fps: 30, tags: ['london', 'fvg', 'session'] },
  { title: 'GBP/JPY Order Block Mitigation', ratio: '9:16' as const, duration: 10000, fps: 30, tags: ['forex', 'gbpjpy', 'orderblock'] },
  { title: 'BTC/USD Liquidity Grab & Reversal', ratio: '9:16' as const, duration: 18000, fps: 30, tags: ['crypto', 'btcusd', 'liquidity'] },
  { title: 'EUR/GBP CHOCH & Multi-Timeframe', ratio: '16:9' as const, duration: 30000, fps: 60, tags: ['forex', 'eurgbp', 'choch'] },
];

// Built-in templates (8 templates, all have workspaceId = null)
const builtInTemplates = [
  { name: 'Liquidity Sweep & MSS Reversal', ratio: '9:16' as const, duration: 12000, fps: 30 },
  { name: 'Bullish BOS & Order Block Entry', ratio: '9:16' as const, duration: 15000, fps: 30 },
  { name: 'Fair Value Gap (FVG) Mitigation', ratio: '9:16' as const, duration: 10000, fps: 30 },
  { name: 'Multi-Timeframe MSS Breakdown', ratio: '9:16' as const, duration: 18000, fps: 60 },
  { name: 'Equal Highs & Sell-Side Sweep', ratio: '9:16' as const, duration: 14000, fps: 30 },
  { name: 'Breaker Block Retest Setup', ratio: '9:16' as const, duration: 11000, fps: 30 },
  { name: 'Classic Break of Structure (BOS)', ratio: '16:9' as const, duration: 20000, fps: 30 },
  { name: 'London Session Sweep & Displace', ratio: '9:16' as const, duration: 16000, fps: 30 },
];

// Built-in patterns by exact category and name from Pattern Builder
const builtInPatterns = {
  'Market Structure': [
    { name: 'Break of Structure (BOS)' },
    { name: 'Market Structure Shift (MSS)' },
    { name: 'Change of Character (CHOCH)' },
    { name: 'Swing High / Low Formation' },
    { name: 'Trend Phase (Expansion / Retracement)' },
  ],
  'Liquidity Concepts': [
    { name: 'Liquidity Sweep (BSL / SSL)' },
    { name: 'Equal Highs (EOH) Grab' },
    { name: 'Equal Lows (EQL) Grab' },
    { name: 'Inducement / Trap' },
    { name: 'Trendline Liquidity (TLL)' },
  ],
  'Imbalances & Zones': [
    { name: 'Fair Value Gap (FVG)' },
    { name: 'Order Block (OB)' },
    { name: 'Breaker Block' },
    { name: 'Mitigation Block' },
    { name: 'Volume Imbalance' },
  ],
  'Advanced Setups': [
    { name: 'Silver Bullet Setup' },
    { name: 'Judas Swing' },
    { name: 'Turtle Soup' },
    { name: '2022 Model Execution' },
    { name: 'London Open Raid' },
  ],
};

function getDefaultSettings() {
  return {
    theme: 'dark',
    defaultRatio: '16:9',
    defaultFps: 30,
    defaultDuration: 10000,
    autoSaveEnabled: true,
    autoSaveIntervalMs: 5000,
    exportFormat: 'mp4',
    exportQuality: 'high',
    gridEnabled: true,
    gridSize: 20,
    snapEnabled: true,
    snapDistance: 10,
    preferences: {},
  };
}

function getMinimalSceneDocument() {
  return {
    schemaVersion: 1,
    id: crypto.randomUUID(),
    projectId: crypto.randomUUID(),
    canvas: { width: 1920, height: 1080, aspectRatio: '16:9' },
    fps: 30,
    duration: 10000,
    candles: [],
    drawings: [],
    annotations: [],
    cameraKeyframes: [],
    timelineTracks: [],
    exportSettings: { format: 'mp4' as const, quality: 'high' as const, fps: 30, aspectRatio: '16:9' },
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
}

/**
 * Convert Y pixel coordinate to price using the formula:
 * price = 1.09100 - (y - 26) / 30000
 */
function yPixelToPrice(y: number): number {
  return 1.09100 - (y - 26) / 30000;
}

/**
 * Generate 18 EUR/USD candles with realistic price action.
 * Data format: [x, openY, closeY, highY, lowY] pixels.
 * Converts Y to price, generates OHLC values.
 */
function generateEURUSDCandles() {
  const candleData = [
    { x: 100, openY: 500, closeY: 480, highY: 510, lowY: 470 },
    { x: 200, openY: 480, closeY: 490, highY: 495, lowY: 475 },
    { x: 300, openY: 490, closeY: 470, highY: 500, lowY: 460 },
    { x: 400, openY: 470, closeY: 450, highY: 480, lowY: 440 },
    { x: 500, openY: 450, closeY: 460, highY: 470, lowY: 445 },
    { x: 600, openY: 460, closeY: 440, highY: 465, lowY: 430 },
    { x: 700, openY: 440, closeY: 430, highY: 445, lowY: 420 },
    { x: 800, openY: 430, closeY: 420, highY: 435, lowY: 410 },
    { x: 900, openY: 420, closeY: 435, highY: 440, lowY: 415 },
    { x: 1000, openY: 435, closeY: 445, highY: 450, lowY: 430 },
    { x: 1100, openY: 445, closeY: 460, highY: 470, lowY: 440 },
    { x: 1200, openY: 460, closeY: 450, highY: 465, lowY: 445 },
    { x: 1300, openY: 450, closeY: 470, highY: 480, lowY: 445 },
    { x: 1400, openY: 470, closeY: 485, highY: 495, lowY: 465 },
    { x: 1500, openY: 485, closeY: 475, highY: 490, lowY: 470 },
    { x: 1600, openY: 475, closeY: 490, highY: 500, lowY: 470 },
    { x: 1700, openY: 490, closeY: 505, highY: 515, lowY: 485 },
    { x: 1800, openY: 505, closeY: 495, highY: 510, lowY: 490 },
  ];

  return candleData.map((data, index) => {
    const open = yPixelToPrice(data.openY);
    const close = yPixelToPrice(data.closeY);
    const high = yPixelToPrice(data.highY);
    const low = yPixelToPrice(data.lowY);

    return {
      id: `candle-${index + 1}`,
      open: parseFloat(open.toFixed(5)),
      high: parseFloat(high.toFixed(5)),
      low: parseFloat(low.toFixed(5)),
      close: parseFloat(close.toFixed(5)),
      start: index * 1000, // 1 second per candle
      duration: 1000,
      colors: { wick: '#E0E0E0', body: '#1A1A1A' },
    };
  });
}

async function seed() {
  try {
    // Check if production
    if (process.env.NODE_ENV === 'production') {
      logger.error('Seed cannot run in production environment');
      process.exit(1);
    }

    logger.info('Starting Phase 3 seed...');
    
    await initDb();
    const db = getDb();

    // Get email from env or use default
    const targetEmail = process.env.SEED_USER_EMAIL || 'alexmwangimungai254@gmail.com';
    logger.info(`Looking for user with email: ${targetEmail}`);

    // Find user by email
    const user = await db.query.users.findFirst({
      where: (users, { eq }) => eq(users.email, targetEmail),
    }) as typeof schema.users.$inferSelect | undefined;

    if (!user) {
      logger.error(`User not found: ${targetEmail}. Please create account first.`);
      process.exit(1);
    }

    logger.info(`Found user: ${user.displayName} (${user.id})`);

    // Find user's workspace
    const workspaceMembers = await db
      .select({ workspaceId: schema.workspaceMembers.workspaceId })
      .from(schema.workspaceMembers)
      .where(eq(schema.workspaceMembers.userId, user.id))
      .limit(1);

    if (!workspaceMembers || workspaceMembers.length === 0) {
      logger.error(`User has no workspace membership`);
      process.exit(1);
    }

    const workspaceId = workspaceMembers[0].workspaceId;
    const workspace = await db.query.workspaces.findFirst({
      where: (workspaces, { eq }) => eq(workspaces.id, workspaceId),
    }) as typeof schema.workspaces.$inferSelect | undefined;

    if (!workspace) {
      logger.error(`Workspace not found`);
      process.exit(1);
    }

    logger.info(`Using workspace: ${workspace.name} (${workspaceId})`);

    // Counters
    let projectsCreated = 0;
    let builtInTemplatesCreated = 0;
    let builtInPatternsCreated = 0;

    // ========== SEED WORKSPACE PROJECTS ==========
    logger.info('Seeding dashboard projects...');
    for (const project of mockProjects) {
      const existingProject = await db.query.projects.findFirst({
        where: (projects, { eq, and, isNull }) =>
          and(
            eq(projects.workspaceId, workspaceId),
            eq(projects.title, project.title),
            isNull(projects.deletedAt)
          ),
      }) as typeof schema.projects.$inferSelect | undefined;

      if (existingProject) {
        logger.info(`  Project already exists: ${project.title}`);
        
        // Special handling for EUR/USD: seed with candles if never edited
        if (project.title === 'EUR/USD Liquidity Sweep & MSS Breakdown' && 
            (existingProject.scene as any).candles.length === 0 && 
            existingProject.version === 0) {
          logger.info(`  🔄 Seeding EUR/USD project with 18 candles and 5 tracks...`);
          
          const candlesBefore = (existingProject.scene as any).candles.length;
          
          // Create scene with 18 EUR/USD candles
          const updatedScene = {
            ...(existingProject.scene as any),
            candles: generateEURUSDCandles(),
            timelineTracks: [
              { id: crypto.randomUUID(), objectId: crypto.randomUUID(), objectName: 'Audio', clips: [], locked: false, visible: true },
              { id: crypto.randomUUID(), objectId: crypto.randomUUID(), objectName: 'Annotations', clips: [], locked: false, visible: true },
              { id: crypto.randomUUID(), objectId: crypto.randomUUID(), objectName: 'Drawings', clips: [], locked: false, visible: true },
              { id: crypto.randomUUID(), objectId: crypto.randomUUID(), objectName: 'Candles', clips: [], locked: false, visible: true },
              { id: crypto.randomUUID(), objectId: crypto.randomUUID(), objectName: 'Camera', clips: [], locked: false, visible: true },
            ],
          };

          // Update project with seeded data
          await db
            .update(schema.projects)
            .set({
              scene: updatedScene,
              version: 1, // Increment version since we edited it
            })
            .where(eq(schema.projects.id, existingProject.id));

          logger.success(`  ✅ EUR/USD seeded: ${candlesBefore} → ${updatedScene.candles.length} candles, 5 tracks added`);
        }
        continue;
      }

      const sceneDocument = getMinimalSceneDocument();
      await db
        .insert(schema.projects)
        .values({
          workspaceId,
          title: project.title,
          ratio: project.ratio,
          duration: project.duration,
          fps: project.fps,
          tags: project.tags,
          scene: sceneDocument,
          version: 0,
        });

      logger.success(`  Created project: ${project.title}`);
      projectsCreated++;
    }

    // ========== SEED BUILT-IN TEMPLATES ==========
    logger.info('Seeding built-in templates...');
    for (const template of builtInTemplates) {
      const existingTemplate = await db.query.templates.findFirst({
        where: (templates, { eq, and, isNull }) =>
          and(
            isNull(templates.workspaceId),
            eq(templates.name, template.name),
            isNull(templates.deletedAt)
          ),
      }) as typeof schema.templates.$inferSelect | undefined;

      if (existingTemplate) {
        logger.info(`  Template already exists: ${template.name}`);
        continue;
      }

      const sceneDocument = getMinimalSceneDocument();
      await db
        .insert(schema.templates)
        .values({
          workspaceId: null,
          name: template.name,
          ratio: template.ratio,
          duration: template.duration,
          fps: template.fps,
          tags: [],
          scene: sceneDocument,
          createdByUserId: null,
          isBuiltIn: true,
          version: 0,
        });

      logger.success(`  Created built-in template: ${template.name}`);
      builtInTemplatesCreated++;
    }

    // ========== SEED BUILT-IN PATTERNS ==========
    logger.info('Seeding built-in patterns...');
    for (const [category, patterns] of Object.entries(builtInPatterns)) {
      for (const pattern of patterns) {
        const existingPattern = await db.query.patterns.findFirst({
          where: (patterns: any, { eq, and, isNull }: Record<string, any>) =>
            and(
              isNull(patterns.workspaceId),
              eq(patterns.name, pattern.name),
              eq(patterns.category, category),
              isNull(patterns.deletedAt)
            ),
        }) as typeof schema.patterns.$inferSelect | undefined;

        if (existingPattern) {
          logger.info(`  Pattern already exists: ${pattern.name} (${category})`);
          continue;
        }

        await db
          .insert(schema.patterns)
          .values({
            workspaceId: null,
            name: pattern.name,
            category: category as typeof schema.patterns.$inferSelect['category'],
            content: { type: category, name: pattern.name },
            tags: [],
            createdByUserId: null,
            isBuiltIn: true,
            version: 0,
          });

        logger.success(`  Created built-in pattern: ${pattern.name} (${category})`);
        builtInPatternsCreated++;
      }
    }

    // ========== SEED USER SETTINGS ==========
    logger.info('Seeding user settings...');
    const existingSettings = await db.query.settings.findFirst({
      where: (settings, { eq, and }) =>
        and(
          eq(settings.userId, user.id),
          eq(settings.workspaceId, workspaceId)
        ),
    }) as typeof schema.settings.$inferSelect | undefined;

    if (!existingSettings) {
      const defaults = getDefaultSettings();
      await db
        .insert(schema.settings)
        .values({
          userId: user.id,
          workspaceId: workspaceId,
          ...defaults,
        });

      logger.success('  Created default settings');
    } else {
      logger.info('  Settings already exist for user');
    }

    // ========== SUMMARY ==========
    logger.success('\n========== PHASE 3 SEED SUMMARY ==========');
    logger.info(`Projects created: ${projectsCreated}/6`);
    logger.info(`Built-in templates created: ${builtInTemplatesCreated}/8`);
    logger.info(`Built-in patterns created: ${builtInPatternsCreated}/20 (5 per category × 4)`);
    logger.info(`Settings: 1 (default settings for user)`);
    logger.info(`\nUser: ${user.displayName} (${user.email})`);
    logger.info(`Workspace: ${workspace.name}`);
    logger.success('\nSeed completed successfully!');

  } catch (error) {
    logger.error('Seed failed', error);
    process.exit(1);
  } finally {
    await closeDb();
  }
}

seed();
