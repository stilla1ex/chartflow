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
  { title: 'EUR/USD Liquidity Sweep & MSS Breakdown', ratio: '9:16' as const, duration: 10800, fps: 30, tags: ['forex', 'eurusd', 'liquidity'] },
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

function getMinimalSceneDocument(ratio: '16:9' | '9:16' | '1:1' | '4:5' = '16:9', duration: number = 10000, fps: number = 30) {
  // Calculate canvas dimensions based on ratio
  let width = 1920;
  let height = 1080;
  
  if (ratio === '9:16') {
    width = 1080;
    height = 1920;
  } else if (ratio === '1:1') {
    width = 1080;
    height = 1080;
  } else if (ratio === '4:5') {
    width = 1080;
    height = 1350;
  }
  
  return {
    schemaVersion: 1,
    id: crypto.randomUUID(),
    projectId: crypto.randomUUID(),
    canvas: { width, height, aspectRatio: ratio },
    fps,
    duration,
    candles: [],
    drawings: [],
    annotations: [],
    cameraKeyframes: [],
    timelineTracks: [],
    exportSettings: { format: 'mp4' as const, quality: 'high' as const, fps, aspectRatio: ratio },
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
}

/**
 * Generate EUR/USD annotations per specification:
 * - BSL line 1.08920, candles 8-15 (times 4800-9000)
 * - MSS line 1.08740, candles 13-17 (times 7800-10200)
 * - FVG box 1.08747-1.08793, candles 15-18 (times 8400-10800)
 * - Short zone red 1.08740-1.08920, candles 15-18 (times 8400-10800)
 * - Short zone green 1.08500-1.08740, candles 15-18 (times 8400-10800)
 * - Sweep arrow from candle 12 at 1.08650 to candle 14 at 1.08780
 * 
 * Note: Candle numbers in spec are 1-indexed, but our indices are 0-indexed
 * Candle 8 in spec = index 7, start time = 7*600 = 4200ms
 */
function generateEURUSDAnnotations() {
  const drawings = [
    // BSL (Buy-side Liquidity) line at 1.08920, candles 8-15
    {
      id: crypto.randomUUID(),
      type: 'hline' as const,
      price: 1.08920,
      startTime: 7 * 600, // Candle 8 (0-indexed: 7)
      endTime: 15 * 600, // Candle 15 (0-indexed: 14) end
      color: '#10B981', // green
      borderWidth: 2,
      opacity: 0.8,
      content: 'BSL',
    },
    // MSS line at 1.08740, candles 13-17
    {
      id: crypto.randomUUID(),
      type: 'hline' as const,
      price: 1.08740,
      startTime: 12 * 600, // Candle 13 (0-indexed: 12)
      endTime: 17 * 600, // Candle 17 (0-indexed: 16) end
      color: '#10B981', // green
      borderWidth: 2,
      opacity: 0.8,
      content: 'MSS',
    },
    // FVG box 1.08747-1.08793, candles 15-18
    {
      id: crypto.randomUUID(),
      type: 'rectangle' as const,
      startTime: 14 * 600, // Candle 15 (0-indexed: 14)
      endTime: 18 * 600, // Candle 18 (0-indexed: 17) end
      highPrice: 1.08793,
      lowPrice: 1.08747,
      color: '#F472B6', // pink
      borderWidth: 2,
      opacity: 0.3,
      content: 'FVG',
    },
    // Short zone - red layer 1.08740-1.08920, candles 15-18
    {
      id: crypto.randomUUID(),
      type: 'rectangle' as const,
      startTime: 14 * 600, // Candle 15
      endTime: 18 * 600, // Candle 18 end
      highPrice: 1.08920,
      lowPrice: 1.08740,
      color: '#EF4444', // red
      borderWidth: 1,
      opacity: 0.2,
      content: 'Short',
    },
    // Short zone - green layer 1.08500-1.08740, candles 15-18
    {
      id: crypto.randomUUID(),
      type: 'rectangle' as const,
      startTime: 14 * 600, // Candle 15
      endTime: 18 * 600, // Candle 18 end
      highPrice: 1.08740,
      lowPrice: 1.08500,
      color: '#26A69A', // green
      borderWidth: 1,
      opacity: 0.2,
      content: '',
    },
    // Sweep arrow from candle 12 at 1.08650 to candle 14 at 1.08780
    {
      id: crypto.randomUUID(),
      type: 'arrow' as const,
      startTime: 11 * 600, // Candle 12 (0-indexed: 11)
      endTime: 13 * 600, // Candle 14 (0-indexed: 13)
      startPrice: 1.08650,
      endPrice: 1.08780,
      color: '#F472B6', // pink
      borderWidth: 3,
      opacity: 0.9,
      content: 'Sweep',
    },
  ];

  return { drawings, annotations: [] };
}

/**
 * Convert Y pixel coordinate to price using the formula:
 * price = 1.09100 - (y - 26) / 30000
 */
function yPixelToPrice(y: number): number {
  return 1.09100 - (y - 26) / 30000;
}

/**
 * Generate 18 EUR/USD candles with exact specification.
 * Data format: [openY, closeY, highY, lowY] per candle.
 * Price formula: price = 1.09100 - (y - 26) / 30000, 5 decimals
 * Timing: candle i (from 0): start = i*600 ms, duration = 600 ms
 * Colors: Up candles #26A69A, down candles #EF4444
 */
function generateEURUSDCandles() {
  // Exact specification: [openY, closeY, highY, lowY]
  const candleData = [
    [168, 163, 158, 172],
    [166, 150, 146, 170],
    [150, 163, 145, 168],
    [163, 155, 150, 166],
    [156, 140, 136, 160],
    [142, 122, 118, 148],
    [124, 108, 103, 128],
    [110, 98, 92, 114],
    [97, 108, 92, 112],
    [106, 116, 80, 122],
    [116, 108, 102, 120],
    [110, 128, 104, 134],
    [126, 110, 104, 135],
    [112, 98, 92, 116],
    [99, 113, 80, 118],
    [112, 138, 106, 144],
    [138, 162, 132, 168],
    [160, 172, 154, 184],
  ];

  return candleData.map(([openY, closeY, highY, lowY], index) => {
    const open = yPixelToPrice(openY);
    const close = yPixelToPrice(closeY);
    const high = yPixelToPrice(highY);
    const low = yPixelToPrice(lowY);
    const bullish = close >= open;

    return {
      id: `candle-${index + 1}`,
      open: parseFloat(open.toFixed(5)),
      high: parseFloat(high.toFixed(5)),
      low: parseFloat(low.toFixed(5)),
      close: parseFloat(close.toFixed(5)),
      start: index * 600, // 600ms per candle
      duration: 600,
      colors: { 
        wick: bullish ? '#26A69A' : '#EF4444', 
        body: bullish ? '#26A69A' : '#EF4444' 
      },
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
        
        // Special handling for EUR/USD: seed with candles and annotations if never edited
        if (project.title === 'EUR/USD Liquidity Sweep & MSS Breakdown' && 
            existingProject.version === 0 &&
            (existingProject.scene as any).candles.length === 0) {
          logger.info(`  🔄 Seeding EUR/USD project: 1080x1920 (9:16), 18 candles, 6 drawings...`);
          
          const { drawings, annotations } = generateEURUSDAnnotations();
          
          // Create scene with correct dimensions, 18 EUR/USD candles, and annotations
          const updatedScene = {
            ...(existingProject.scene as any),
            canvas: { width: 1080, height: 1920, aspectRatio: '9:16' as const },
            fps: 30,
            duration: 10800, // 18 candles * 600ms = 10.8 seconds
            candles: generateEURUSDCandles(),
            drawings,
            annotations,
            exportSettings: { 
              format: 'mp4' as const, 
              quality: 'high' as const, 
              fps: 30, 
              aspectRatio: '9:16' as const 
            },
            timelineTracks: [
              { id: crypto.randomUUID(), objectId: crypto.randomUUID(), objectName: 'Audio', clips: [], locked: false, visible: true },
              { id: crypto.randomUUID(), objectId: crypto.randomUUID(), objectName: 'Annotations', clips: [], locked: false, visible: true },
              { id: crypto.randomUUID(), objectId: crypto.randomUUID(), objectName: 'Drawings', clips: [], locked: false, visible: true },
              { id: crypto.randomUUID(), objectId: crypto.randomUUID(), objectName: 'Candles', clips: [], locked: false, visible: true },
              { id: crypto.randomUUID(), objectId: crypto.randomUUID(), objectName: 'Camera', clips: [], locked: false, visible: true },
            ],
          };

          // Update project with seeded data (don't increment version - still considered unseeded)
          await db
            .update(schema.projects)
            .set({
              scene: updatedScene,
              ratio: '9:16',
              duration: 10800,
              version: 0, // Keep version 0 since this is initial seed data
            })
            .where(eq(schema.projects.id, existingProject.id));

          logger.success(`  ✅ EUR/USD seeded: 1080x1920, 18 candles, 6 drawings, 5 tracks`);
        }
        continue;
      }

      const sceneDocument = getMinimalSceneDocument(project.ratio, project.duration, project.fps);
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

      const sceneDocument = getMinimalSceneDocument(template.ratio, template.duration, template.fps);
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
