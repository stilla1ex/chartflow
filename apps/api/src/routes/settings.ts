import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { eq, and } from 'drizzle-orm';
import { z } from 'zod';
import {
  UpdateSettingsSchema,
  SettingsSchema,
} from '@chartflow/shared';
import { getDbFromRequest, schema } from '../db/client';
import { ValidationError, AuthenticationError } from '../utils/errors';
import { logger } from '../utils/logger';
import { generateRequestId } from '../utils/logger';

const SESSION_COOKIE_NAME = 'chartflow_session';

// Middleware to verify user is authenticated and get workspace context
async function getAuthContext(request: FastifyRequest, reply: FastifyReply) {
  const sessionId = request.cookies[SESSION_COOKIE_NAME];
  
  if (!sessionId) {
    throw new AuthenticationError('No active session');
  }

  const db = getDbFromRequest(request);
  const session = await db.query.sessions.findFirst({
    where: eq(schema.sessions.id, sessionId),
    with: { user: true, workspace: true },
  }) as (typeof schema.sessions.$inferSelect & {
    user: typeof schema.users.$inferSelect;
    workspace: typeof schema.workspaces.$inferSelect;
  }) | undefined;

  if (!session || session.expiresAt < new Date()) {
    reply.clearCookie(SESSION_COOKIE_NAME, { path: '/' });
    throw new AuthenticationError('Session expired');
  }

  return { session, userId: session.userId, workspaceId: session.workspaceId };
}

// Get default settings object
function getDefaultSettings(): z.infer<typeof SettingsSchema> {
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
    bullishColor: '#10B981',
    bearishColor: '#EF4444',
    wickBullish: '#34D399',
    wickBearish: '#F87171',
    candleWidth: 45,
    animDuration: '0.85',
    easingStyle: 'Ease In-Out (Bezier)',
    priceAxisPrecision: '5 Decimals (e.g. 1.08200)',
    timezone: 'UTC / London & NY Highlight',
    ohlcValidation: true,
    gridOpacity: 18,
    showGrid: false,
    timelineSnapToGrid: true,
    preferences: {},
  };
}

export async function setupSettingsRoutes(app: FastifyInstance) {
  // Get current user settings for workspace
  app.get('/api/settings', async (request: FastifyRequest, reply: FastifyReply) => {
    const requestId = generateRequestId();
    
    try {
      const { userId, workspaceId } = await getAuthContext(request, reply);

      const db = getDbFromRequest(request);
      const settings = await db
        .select()
        .from(schema.settings)
        .where(
          and(
            eq(schema.settings.userId, userId),
            eq(schema.settings.workspaceId, workspaceId)
          )
        )
        .limit(1);

      if (settings.length === 0) {
        // Return default settings if none exist
        logger.info(`[${requestId}] No settings found for user ${userId}, returning defaults`);
        return reply.send({
          success: true,
          data: {
            userId,
            workspaceId,
            ...getDefaultSettings(),
          },
        });
      }

      logger.info(`[${requestId}] Retrieved settings for user ${userId}`);
      
      return reply.send({
        success: true,
        data: settings[0],
      });
    } catch (error) {
      logger.error(`[${requestId}] Failed to get settings`, error);
      if (error instanceof AuthenticationError) {
        return reply.status(401).send({ error: 'Unauthorized', message: error.message });
      }
      return reply.status(500).send({ error: 'Internal Server Error', message: 'Failed to get settings' });
    }
  });

  // Save/update settings for current user
  app.post('/api/settings', async (request: FastifyRequest, reply: FastifyReply) => {
    const requestId = generateRequestId();
    
    try {
      const { userId, workspaceId } = await getAuthContext(request, reply);
      const body = UpdateSettingsSchema.parse(request.body);

      const db = getDbFromRequest(request);

      // Check if settings exist
      const existing = await db
        .select()
        .from(schema.settings)
        .where(
          and(
            eq(schema.settings.userId, userId),
            eq(schema.settings.workspaceId, workspaceId)
          )
        )
        .limit(1);

      let settings;

      if (existing.length > 0) {
        // Update existing settings
        settings = await db
          .update(schema.settings)
          .set({
            ...body,
            updatedAt: new Date(),
          })
          .where(
            and(
              eq(schema.settings.userId, userId),
              eq(schema.settings.workspaceId, workspaceId)
            )
          )
          .returning();
        logger.info(`[${requestId}] Updated settings for user ${userId}`);
      } else {
        // Create new settings
        const defaults = getDefaultSettings();
        settings = await db
          .insert(schema.settings)
          .values({
            userId,
            workspaceId,
            ...defaults,
            ...body,
          })
          .returning();
        logger.info(`[${requestId}] Created new settings for user ${userId}`);
      }

      return reply.send({
        success: true,
        data: settings[0],
      });
    } catch (error) {
      logger.error(`[${requestId}] Failed to save settings`, error);
      
      // Handle Zod validation errors
      if (error instanceof Error && error.name === 'ZodError') {
        const zodError = error as { errors?: unknown[] };
        logger.warn('Validation error', { requestId });
        return reply.status(400).send({
          error: 'VALIDATION_ERROR',
          message: 'Invalid request data',
          details: JSON.stringify(zodError.errors || []),
        } as any);
      }
      
      if (error instanceof ValidationError) {
        return reply.status(400).send({ error: 'Validation Error', message: error.message });
      }
      if (error instanceof AuthenticationError) {
        return reply.status(401).send({ error: 'Unauthorized', message: error.message });
      }
      return reply.status(500).send({ error: 'Internal Server Error', message: 'Failed to save settings' });
    }
  });

  // Update settings (PUT is an alias for POST, standard REST convention)
  app.put('/api/settings', async (request: FastifyRequest, reply: FastifyReply) => {
    const requestId = generateRequestId();
    
    try {
      const { userId, workspaceId } = await getAuthContext(request, reply);
      const body = UpdateSettingsSchema.parse(request.body);

      const db = getDbFromRequest(request);

      // Check if settings exist
      const existing = await db
        .select()
        .from(schema.settings)
        .where(
          and(
            eq(schema.settings.userId, userId),
            eq(schema.settings.workspaceId, workspaceId)
          )
        )
        .limit(1);

      let settings;

      if (existing.length > 0) {
        // Update existing settings
        settings = await db
          .update(schema.settings)
          .set({
            ...body,
            updatedAt: new Date(),
          })
          .where(
            and(
              eq(schema.settings.userId, userId),
              eq(schema.settings.workspaceId, workspaceId)
            )
          )
          .returning();
        logger.info(`[${requestId}] Updated settings for user ${userId}`);
      } else {
        // Create new settings
        const defaults = getDefaultSettings();
        settings = await db
          .insert(schema.settings)
          .values({
            userId,
            workspaceId,
            ...defaults,
            ...body,
          })
          .returning();
        logger.info(`[${requestId}] Created new settings for user ${userId}`);
      }

      return reply.send({
        success: true,
        data: settings[0],
      });
    } catch (error) {
      logger.error(`[${requestId}] Failed to save settings`, error);
      
      // Handle Zod validation errors
      if (error instanceof Error && error.name === 'ZodError') {
        const zodError = error as { errors?: unknown[] };
        logger.warn('Validation error', { requestId });
        return reply.status(400).send({
          error: 'VALIDATION_ERROR',
          message: 'Invalid request data',
          details: JSON.stringify(zodError.errors || []),
        } as any);
      }
      
      if (error instanceof ValidationError) {
        return reply.status(400).send({ error: 'Validation Error', message: error.message });
      }
      if (error instanceof AuthenticationError) {
        return reply.status(401).send({ error: 'Unauthorized', message: error.message });
      }
      return reply.status(500).send({ error: 'Internal Server Error', message: 'Failed to save settings' });
    }
  });

  // Reset settings to defaults
  app.post('/api/settings/reset', async (request: FastifyRequest, reply: FastifyReply) => {
    const requestId = generateRequestId();
    
    try {
      const { userId, workspaceId } = await getAuthContext(request, reply);

      const db = getDbFromRequest(request);
      const defaults = getDefaultSettings();

      // Check if settings exist
      const existing = await db
        .select()
        .from(schema.settings)
        .where(
          and(
            eq(schema.settings.userId, userId),
            eq(schema.settings.workspaceId, workspaceId)
          )
        )
        .limit(1);

      let settings;

      if (existing.length > 0) {
        // Update to defaults
        settings = await db
          .update(schema.settings)
          .set({
            ...defaults,
            updatedAt: new Date(),
          })
          .where(
            and(
              eq(schema.settings.userId, userId),
              eq(schema.settings.workspaceId, workspaceId)
            )
          )
          .returning();
      } else {
        // Create with defaults
        settings = await db
          .insert(schema.settings)
          .values({
            userId,
            workspaceId,
            ...defaults,
          })
          .returning();
      }

      logger.info(`[${requestId}] Reset settings to defaults for user ${userId}`);
      
      return reply.send({
        success: true,
        data: settings[0],
      });
    } catch (error) {
      logger.error(`[${requestId}] Failed to reset settings`, error);
      if (error instanceof AuthenticationError) {
        return reply.status(401).send({ error: 'Unauthorized', message: error.message });
      }
      return reply.status(500).send({ error: 'Internal Server Error', message: 'Failed to reset settings' });
    }
  });

  // Get settings theme
  app.get('/api/settings/theme', async (request: FastifyRequest, reply: FastifyReply) => {
    const requestId = generateRequestId();
    
    try {
      const { userId, workspaceId } = await getAuthContext(request, reply);

      const db = getDbFromRequest(request);
      const settings = await db
        .select()
        .from(schema.settings)
        .where(
          and(
            eq(schema.settings.userId, userId),
            eq(schema.settings.workspaceId, workspaceId)
          )
        )
        .limit(1);

      const theme = settings.length > 0 ? settings[0].theme : getDefaultSettings().theme;

      logger.info(`[${requestId}] Retrieved theme for user ${userId}: ${theme}`);
      
      return reply.send({
        success: true,
        data: { theme },
      });
    } catch (error) {
      logger.error(`[${requestId}] Failed to get theme`, error);
      if (error instanceof AuthenticationError) {
        return reply.status(401).send({ error: 'Unauthorized', message: error.message });
      }
      return reply.status(500).send({ error: 'Internal Server Error', message: 'Failed to get theme' });
    }
  });

  // Update settings theme
  app.patch('/api/settings/theme', async (request: FastifyRequest, reply: FastifyReply) => {
    const requestId = generateRequestId();
    
    try {
      const { userId, workspaceId } = await getAuthContext(request, reply);
      const { theme } = request.body as { theme?: string };

      if (!theme || !['light', 'dark'].includes(theme)) {
        throw new ValidationError('Invalid theme. Must be "light" or "dark"');
      }

      const db = getDbFromRequest(request);

      // Check if settings exist
      const existing = await db
        .select()
        .from(schema.settings)
        .where(
          and(
            eq(schema.settings.userId, userId),
            eq(schema.settings.workspaceId, workspaceId)
          )
        )
        .limit(1);

      let settings;

      if (existing.length > 0) {
        // Update existing
        settings = await db
          .update(schema.settings)
          .set({
            theme: theme as 'light' | 'dark',
            updatedAt: new Date(),
          })
          .where(
            and(
              eq(schema.settings.userId, userId),
              eq(schema.settings.workspaceId, workspaceId)
            )
          )
          .returning();
      } else {
        // Create new with theme
        const defaults = getDefaultSettings();
        settings = await db
          .insert(schema.settings)
          .values({
            userId,
            workspaceId,
            ...defaults,
            theme: theme as 'light' | 'dark',
          })
          .returning();
      }

      logger.info(`[${requestId}] Updated theme to ${theme} for user ${userId}`);
      
      return reply.send({
        success: true,
        data: settings[0],
      });
    } catch (error) {
      logger.error(`[${requestId}] Failed to update theme`, error);
      if (error instanceof ValidationError) {
        return reply.status(400).send({ error: 'Validation Error', message: error.message });
      }
      if (error instanceof AuthenticationError) {
        return reply.status(401).send({ error: 'Unauthorized', message: error.message });
      }
      return reply.status(500).send({ error: 'Internal Server Error', message: 'Failed to update theme' });
    }
  });

  // Batch update multiple setting preferences
  app.patch('/api/settings/preferences', async (request: FastifyRequest, reply: FastifyReply) => {
    const requestId = generateRequestId();
    
    try {
      const { userId, workspaceId } = await getAuthContext(request, reply);
      const { preferences } = request.body as { preferences?: Record<string, unknown> };

      if (!preferences || typeof preferences !== 'object') {
        throw new ValidationError('Preferences must be an object');
      }

      const db = getDbFromRequest(request);

      // Check if settings exist
      const existing = await db
        .select()
        .from(schema.settings)
        .where(
          and(
            eq(schema.settings.userId, userId),
            eq(schema.settings.workspaceId, workspaceId)
          )
        )
        .limit(1);

      let settings;

      if (existing.length > 0) {
        // Merge with existing preferences
        const currentPrefs = (existing[0].preferences || {}) as Record<string, unknown>;
        const merged = { ...currentPrefs, ...preferences };
        
        settings = await db
          .update(schema.settings)
          .set({
            preferences: merged,
            updatedAt: new Date(),
          })
          .where(
            and(
              eq(schema.settings.userId, userId),
              eq(schema.settings.workspaceId, workspaceId)
            )
          )
          .returning();
      } else {
        // Create new with preferences
        const defaults = getDefaultSettings();
        settings = await db
          .insert(schema.settings)
          .values({
            userId,
            workspaceId,
            ...defaults,
            preferences,
          })
          .returning();
      }

      logger.info(`[${requestId}] Updated preferences for user ${userId}`);
      
      return reply.send({
        success: true,
        data: settings[0],
      });
    } catch (error) {
      logger.error(`[${requestId}] Failed to update preferences`, error);
      if (error instanceof ValidationError) {
        return reply.status(400).send({ error: 'Validation Error', message: error.message });
      }
      if (error instanceof AuthenticationError) {
        return reply.status(401).send({ error: 'Unauthorized', message: error.message });
      }
      return reply.status(500).send({ error: 'Internal Server Error', message: 'Failed to update preferences' });
    }
  });
}

