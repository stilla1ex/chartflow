import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { eq, and, ilike, isNull, desc, asc } from 'drizzle-orm';
import { z } from 'zod';
import {
  CreateProjectSchema,
  UpdateProjectSchema,
  ListProjectsSchema,
  SaveSceneSchema,
  SceneDocumentSchema,
} from '@chartflow/shared';
import { getDbFromRequest, schema } from '../db/client';
import { ValidationError, NotFoundError, AuthenticationError } from '../utils/errors';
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

  return { userId: session.userId, workspaceId: session.workspaceId };
}

export async function setupProjectRoutes(app: FastifyInstance) {
  // List projects
  app.get('/api/projects', async (request: FastifyRequest, reply: FastifyReply) => {
    const requestId = generateRequestId();
    
    try {
      const { workspaceId } = await getAuthContext(request, reply);
      const params = ListProjectsSchema.parse(request.query);
      
      const db = getDbFromRequest(request);
      
      // Build where clause
      const whereConditions = [
        eq(schema.projects.workspaceId, workspaceId),
        isNull(schema.projects.deletedAt),
      ];
      
      if (params.search) {
        whereConditions.push(ilike(schema.projects.title, `%${params.search}%`));
      }
      
      if (params.ratio) {
        whereConditions.push(eq(schema.projects.ratio, params.ratio));
      }

      // Build query
      let query = db
        .select({
          id: schema.projects.id,
          workspaceId: schema.projects.workspaceId,
          title: schema.projects.title,
          ratio: schema.projects.ratio,
          duration: schema.projects.duration,
          fps: schema.projects.fps,
          tags: schema.projects.tags,
          version: schema.projects.version,
          createdAt: schema.projects.createdAt,
          updatedAt: schema.projects.updatedAt,
          scene: schema.projects.scene,
        })
        .from(schema.projects)
        .where(and(...whereConditions)) as any;

      // Sort
      if (params.sort === 'name') {
        query = params.order === 'asc' 
          ? query.orderBy(asc(schema.projects.title)) 
          : query.orderBy(desc(schema.projects.title));
      } else if (params.sort === 'created') {
        query = params.order === 'asc' 
          ? query.orderBy(asc(schema.projects.createdAt)) 
          : query.orderBy(desc(schema.projects.createdAt));
      } else {
        query = params.order === 'asc' 
          ? query.orderBy(asc(schema.projects.updatedAt)) 
          : query.orderBy(desc(schema.projects.updatedAt));
      }

      // Get projects
      const projects = await query.limit(params.limit).offset(params.offset);

      // Extract preview data (candles and drawings only) from scene
      const projectsWithPreview = projects.map((p: any) => ({
        ...p,
        preview: p.scene ? {
          candles: p.scene.candles || [],
          drawings: p.scene.drawings || [],
        } : null,
        scene: undefined, // Remove full scene from list response
      }));

      // Get total count
      const countResult = await db
        .select({ count: schema.projects.id })
        .from(schema.projects)
        .where(and(...whereConditions));
      
      const total = countResult.length;

      logger.info('Projects listed', { requestId, count: projects.length, total });

      return reply.send({
        success: true,
        data: {
          projects: projectsWithPreview,
          pagination: {
            total,
            limit: params.limit,
            offset: params.offset,
          },
        },
      });
    } catch (error) {
      if (error instanceof ValidationError) {
        return reply.status(error.statusCode).send({
          error: error.code,
          message: error.message,
          details: error.details,
        });
      }
      if (error instanceof AuthenticationError) {
        return reply.status(error.statusCode).send({
          error: error.code,
          message: error.message,
        });
      }
      logger.error('List projects failed', error, { requestId });
      return reply.status(500).send({
        error: 'INTERNAL_ERROR',
        message: 'Failed to list projects',
      });
    }
  });

  // Create project
  app.post('/api/projects', async (request: FastifyRequest, reply: FastifyReply) => {
    const requestId = generateRequestId();
    
    try {
      const { workspaceId } = await getAuthContext(request, reply);
      const input = CreateProjectSchema.parse(request.body);
      
      const db = getDbFromRequest(request);

      // Create initial scene document
      const sceneDocument = {
        schemaVersion: 1,
        id: crypto.randomUUID(),
        projectId: crypto.randomUUID(), // Placeholder, will be replaced
        canvas: {
          width: input.ratio === '16:9' ? 1920 : input.ratio === '9:16' ? 1080 : 1080,
          height: input.ratio === '16:9' ? 1080 : input.ratio === '9:16' ? 1920 : 1080,
          aspectRatio: input.ratio,
        },
        fps: input.fps,
        duration: input.duration,
        candles: [],
        drawings: [],
        annotations: [],
        cameraKeyframes: [],
        timelineTracks: [],
        exportSettings: {
          format: 'mp4' as const,
          quality: 'high' as const,
          fps: 30,
          aspectRatio: input.ratio,
        },
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      const [project] = await db
        .insert(schema.projects)
        .values({
          workspaceId,
          title: input.title,
          ratio: input.ratio,
          duration: input.duration,
          fps: input.fps,
          tags: input.tags,
          scene: sceneDocument,
          version: 0,
        })
        .returning();

      logger.success('Project created', { requestId, projectId: project.id });

      return reply.status(201).send({
        success: true,
        data: project,
      });
    } catch (error) {
      if (error instanceof ValidationError) {
        return reply.status(error.statusCode).send({
          error: error.code,
          message: error.message,
          details: error.details,
        });
      }
      if (error instanceof AuthenticationError) {
        return reply.status(error.statusCode).send({
          error: error.code,
          message: error.message,
        });
      }
      logger.error('Create project failed', error, { requestId });
      return reply.status(500).send({
        error: 'INTERNAL_ERROR',
        message: 'Failed to create project',
      });
    }
  });

  // Get project
  app.get<{ Params: { id: string } }>('/api/projects/:id', async (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
    const requestId = generateRequestId();
    
    try {
      const { workspaceId } = await getAuthContext(request, reply);
      const { id } = request.params;
      
      // Validate ID is not empty, 'undefined', or '[object Object]'
      if (!id || id === 'undefined' || id === '[object Object]' || id.trim() === '') {
        return reply.status(400).send({
          error: 'INVALID_ID',
          message: 'Project ID must be a valid non-empty string',
        });
      }
      
      const db = getDbFromRequest(request);
      const project = await db.query.projects.findFirst({
        where: and(
          eq(schema.projects.id, id),
          eq(schema.projects.workspaceId, workspaceId),
          isNull(schema.projects.deletedAt)
        ),
      }) as typeof schema.projects.$inferSelect | undefined;

      if (!project) {
        throw new NotFoundError('Project not found');
      }

      logger.info('Project retrieved', { requestId, projectId: id });

      return reply.send({
        success: true,
        data: project,
      });
    } catch (error) {
      if (error instanceof ValidationError || error instanceof NotFoundError) {
        return reply.status(error.statusCode).send({
          error: error.code,
          message: error.message,
        });
      }
      if (error instanceof AuthenticationError) {
        return reply.status(error.statusCode).send({
          error: error.code,
          message: error.message,
        });
      }
      logger.error('Get project failed', error, { requestId });
      return reply.status(500).send({
        error: 'INTERNAL_ERROR',
        message: 'Failed to get project',
      });
    }
  });

  // Update project (rename, tags)
  app.patch<{ Params: { id: string } }>('/api/projects/:id', async (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
    const requestId = generateRequestId();
    
    try {
      const { workspaceId } = await getAuthContext(request, reply);
      const { id } = request.params;
      const input = UpdateProjectSchema.parse(request.body);
      
      const db = getDbFromRequest(request);

      // Verify project exists and belongs to workspace
      const existing = await db.query.projects.findFirst({
        where: and(
          eq(schema.projects.id, id),
          eq(schema.projects.workspaceId, workspaceId),
          isNull(schema.projects.deletedAt)
        ),
      }) as typeof schema.projects.$inferSelect | undefined;

      if (!existing) {
        throw new NotFoundError('Project not found');
      }

      const [project] = await db
        .update(schema.projects)
        .set({
          title: input.title || existing.title,
          tags: input.tags || existing.tags,
          updatedAt: new Date(),
        })
        .where(eq(schema.projects.id, id))
        .returning();

      logger.success('Project updated', { requestId, projectId: id });

      return reply.send({
        success: true,
        data: project,
      });
    } catch (error) {
      if (error instanceof ValidationError || error instanceof NotFoundError) {
        return reply.status(error.statusCode).send({
          error: error.code,
          message: error.message,
        });
      }
      if (error instanceof AuthenticationError) {
        return reply.status(error.statusCode).send({
          error: error.code,
          message: error.message,
        });
      }
      logger.error('Update project failed', error, { requestId });
      return reply.status(500).send({
        error: 'INTERNAL_ERROR',
        message: 'Failed to update project',
      });
    }
  });

  // Duplicate project
  app.post<{ Params: { id: string } }>('/api/projects/:id/duplicate', async (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
    const requestId = generateRequestId();
    
    try {
      const { workspaceId } = await getAuthContext(request, reply);
      const { id } = request.params;
      
      // Validate project ID format
      if (!id.match(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i)) {
        return reply.status(400).send({
          error: 'Validation Error',
          message: 'Invalid project ID format',
        });
      }
      
      const db = getDbFromRequest(request);

      const existing = await db.query.projects.findFirst({
        where: and(
          eq(schema.projects.id, id),
          eq(schema.projects.workspaceId, workspaceId),
          isNull(schema.projects.deletedAt)
        ),
      }) as typeof schema.projects.$inferSelect | undefined;

      if (!existing) {
        return reply.status(404).send({
          error: 'Not Found',
          message: 'Project not found',
        });
      }

      const [duplicate] = await db
        .insert(schema.projects)
        .values({
          workspaceId,
          title: `${existing.title} (Copy)`,
          ratio: existing.ratio,
          duration: existing.duration,
          fps: existing.fps,
          tags: existing.tags,
          scene: existing.scene,
          version: 0,
        })
        .returning();

      logger.info(`[${requestId}] Project duplicated: ${id} -> ${duplicate.id}`);

      return reply.status(201).send({
        success: true,
        data: duplicate,
      });
    } catch (error) {
      if (error instanceof AuthenticationError) {
        return reply.status(401).send({
          error: 'Unauthorized',
          message: error.message,
        });
      }
      logger.error(`[${requestId}] Failed to duplicate project`, error);
      return reply.status(500).send({
        error: 'Internal Server Error',
        message: 'Failed to duplicate project',
      });
    }
  });

  // Soft delete project
  app.delete<{ Params: { id: string } }>('/api/projects/:id', async (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
    const requestId = generateRequestId();
    
    try {
      const { workspaceId } = await getAuthContext(request, reply);
      const { id } = request.params;
      
      const db = getDbFromRequest(request);

      const existing = await db.query.projects.findFirst({
        where: and(
          eq(schema.projects.id, id),
          eq(schema.projects.workspaceId, workspaceId),
          isNull(schema.projects.deletedAt)
        ),
      }) as typeof schema.projects.$inferSelect | undefined;

      if (!existing) {
        throw new NotFoundError('Project not found');
      }

      await db
        .update(schema.projects)
        .set({ deletedAt: new Date() })
        .where(eq(schema.projects.id, id));

      logger.success('Project deleted', { requestId, projectId: id });

      return reply.send({ success: true });
    } catch (error) {
      if (error instanceof ValidationError || error instanceof NotFoundError) {
        return reply.status(error.statusCode).send({
          error: error.code,
          message: error.message,
        });
      }
      if (error instanceof AuthenticationError) {
        return reply.status(error.statusCode).send({
          error: error.code,
          message: error.message,
        });
      }
      logger.error('Delete project failed', error, { requestId });
      return reply.status(500).send({
        error: 'INTERNAL_ERROR',
        message: 'Failed to delete project',
      });
    }
  });

  // Restore deleted project
  app.post<{ Params: { id: string } }>('/api/projects/:id/restore', async (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
    const requestId = generateRequestId();
    
    try {
      const { workspaceId } = await getAuthContext(request, reply);
      const { id } = request.params;
      
      const db = getDbFromRequest(request);

      const existing = await db.query.projects.findFirst({
        where: and(
          eq(schema.projects.id, id),
          eq(schema.projects.workspaceId, workspaceId)
        ),
      }) as typeof schema.projects.$inferSelect | undefined;

      if (!existing || !existing.deletedAt) {
        throw new NotFoundError('Project not found or not deleted');
      }

      await db
        .update(schema.projects)
        .set({ deletedAt: null })
        .where(eq(schema.projects.id, id));

      logger.success('Project restored', { requestId, projectId: id });

      return reply.send({ success: true });
    } catch (error) {
      if (error instanceof ValidationError || error instanceof NotFoundError) {
        return reply.status(error.statusCode).send({
          error: error.code,
          message: error.message,
        });
      }
      if (error instanceof AuthenticationError) {
        return reply.status(error.statusCode).send({
          error: error.code,
          message: error.message,
        });
      }
      logger.error('Restore project failed', error, { requestId });
      return reply.status(500).send({
        error: 'INTERNAL_ERROR',
        message: 'Failed to restore project',
      });
    }
  });

  // Save scene
  app.post<{ Params: { id: string } }>('/api/projects/:id/scene', async (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
    const requestId = generateRequestId();
    
    try {
      const { workspaceId } = await getAuthContext(request, reply);
      const { id } = request.params;
      const input = SaveSceneSchema.parse(request.body);
      
      const db = getDbFromRequest(request);

      const existing = await db.query.projects.findFirst({
        where: and(
          eq(schema.projects.id, id),
          eq(schema.projects.workspaceId, workspaceId),
          isNull(schema.projects.deletedAt)
        ),
      }) as typeof schema.projects.$inferSelect | undefined;

      if (!existing) {
        throw new NotFoundError('Project not found');
      }

      // Check version conflict
      if (existing.version !== input.version) {
        logger.warn('Version conflict on scene save', { 
          requestId, 
          projectId: id, 
          expectedVersion: existing.version, 
          clientVersion: input.version 
        });
        return reply.status(409).send({
          error: 'VERSION_CONFLICT',
          message: 'Scene has been modified by another client',
          details: {
            currentVersion: existing.version,
            clientVersion: input.version,
          },
        });
      }

      // Validate scene document
      const validatedScene = SceneDocumentSchema.parse(input.scene);

      const [updated] = await db
        .update(schema.projects)
        .set({
          scene: validatedScene,
          version: existing.version + 1,
          updatedAt: new Date(),
        })
        .where(eq(schema.projects.id, id))
        .returning();

      logger.success('Scene saved', { requestId, projectId: id, version: updated.version });

      return reply.send({
        success: true,
        data: {
          project: updated,
          version: updated.version,
        },
      });
    } catch (error) {
      if (error instanceof ValidationError || error instanceof NotFoundError) {
        return reply.status(error.statusCode).send({
          error: error.code,
          message: error.message,
          details: error.details,
        });
      }
      if (error instanceof AuthenticationError) {
        return reply.status(error.statusCode).send({
          error: error.code,
          message: error.message,
        });
      }
      if (error instanceof z.ZodError) {
        return reply.status(400).send({
          error: 'VALIDATION_ERROR',
          message: 'Invalid scene document',
          details: error.errors,
        });
      }
      logger.error('Save scene failed', error, { requestId });
      return reply.status(500).send({
        error: 'INTERNAL_ERROR',
        message: 'Failed to save scene',
      });
    }
  });

  // Insert pattern into project
  app.post<{ Params: { projectId: string } }>('/api/projects/:projectId/patterns', async (request: FastifyRequest<{ Params: { projectId: string } }>, reply: FastifyReply) => {
    const requestId = generateRequestId();

    try {
      const { projectId } = request.params;
      const { workspaceId } = await getAuthContext(request, reply);
      const body = z.object({
        pattern: z.object({
          name: z.string(),
          category: z.enum(['Market Structure', 'Liquidity Concepts', 'Imbalances & Zones', 'Advanced Setups']),
          content: z.record(z.unknown()),
        }),
        position: z.object({
          x: z.number(),
          y: z.number(),
        }),
      }).parse(request.body);

      const db = getDbFromRequest(request);

      // Verify project exists and belongs to workspace
      const project = await db.query.projects.findFirst({
        where: and(
          eq(schema.projects.id, projectId),
          eq(schema.projects.workspaceId, workspaceId),
          isNull(schema.projects.deletedAt)
        ),
      }) as typeof schema.projects.$inferSelect | undefined;

      if (!project) {
        throw new NotFoundError('Project not found');
      }

      // Create the pattern
      const [pattern] = await db
        .insert(schema.patterns)
        .values({
          name: body.pattern.name,
          category: body.pattern.category,
          workspaceId,
          content: body.pattern.content,
        })
        .returning();

      logger.success('Pattern inserted into project', { requestId, patternId: pattern.id, projectId });

      return reply.status(201).send({
        success: true,
        data: pattern,
      });
    } catch (error) {
      if (error instanceof ValidationError || error instanceof NotFoundError) {
        return reply.status(error.statusCode).send({
          error: error.code,
          message: error.message,
          details: error.details,
        });
      }
      if (error instanceof AuthenticationError) {
        return reply.status(error.statusCode).send({
          error: error.code,
          message: error.message,
        });
      }
      if (error instanceof z.ZodError) {
        return reply.status(400).send({
          error: 'VALIDATION_ERROR',
          message: 'Invalid request data',
          details: error.errors,
        });
      }
      logger.error('Insert pattern failed', error, { requestId });
      return reply.status(500).send({
        error: 'INTERNAL_ERROR',
        message: 'Failed to insert pattern',
      });
    }
  });
}
