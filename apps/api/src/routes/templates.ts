import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { eq, and, or, ilike, isNull, desc, asc, sql } from 'drizzle-orm';
import {
  CreateTemplateSchema,
  UpdateTemplateSchema,
  ListTemplatesSchema,
  SaveProjectAsTemplateSchema,
} from '@chartflow/shared';
import { getDbFromRequest, schema } from '../db/client';
import { ValidationError, NotFoundError, ConflictError, AuthenticationError } from '../utils/errors';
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

export async function setupTemplateRoutes(app: FastifyInstance) {
  // List templates (workspace-specific + built-in)
  app.get('/api/templates', async (request: FastifyRequest, reply: FastifyReply) => {
    const requestId = generateRequestId();
    
    try {
      const { workspaceId } = await getAuthContext(request, reply);
      
      // Parse and coerce query parameters manually since fastify returns them as strings
      const rawParams = request.query as Record<string, string | string[] | undefined>;
      
      // Convert string arrays to single values
      const queryObject: Record<string, string | number | boolean | undefined> = {
        sort: Array.isArray(rawParams.sort) ? rawParams.sort[0] : rawParams.sort,
        order: Array.isArray(rawParams.order) ? rawParams.order[0] : rawParams.order,
        search: Array.isArray(rawParams.search) ? rawParams.search[0] : rawParams.search,
        ratio: Array.isArray(rawParams.ratio) ? rawParams.ratio[0] : rawParams.ratio,
        limit: rawParams.limit ? (Array.isArray(rawParams.limit) ? rawParams.limit[0] : rawParams.limit) : undefined,
        offset: rawParams.offset ? (Array.isArray(rawParams.offset) ? rawParams.offset[0] : rawParams.offset) : undefined,
        includeBuiltIn: rawParams.includeBuiltIn ? (Array.isArray(rawParams.includeBuiltIn) ? rawParams.includeBuiltIn[0] : rawParams.includeBuiltIn) : undefined,
      };

      // Convert numeric strings
      if (queryObject.limit) queryObject.limit = parseInt(queryObject.limit as string, 10);
      if (queryObject.offset) queryObject.offset = parseInt(queryObject.offset as string, 10);
      if (queryObject.includeBuiltIn) queryObject.includeBuiltIn = queryObject.includeBuiltIn === 'true';

      const params = ListTemplatesSchema.parse(queryObject);
      
      const db = getDbFromRequest(request);

      // Build query conditions array
      const conditionsArray: any[] = [isNull(schema.templates.deletedAt)];

      // Filter by workspace (include built-in if requested)
      if (params.includeBuiltIn) {
        conditionsArray.push(
          or(
            eq(schema.templates.workspaceId, workspaceId),
            isNull(schema.templates.workspaceId)
          )
        );
      } else {
        conditionsArray.push(eq(schema.templates.workspaceId, workspaceId));
      }

      // Filter by search
      if (params.search) {
        const searchTerm = `%${params.search}%`;
        conditionsArray.push(
          or(
            ilike(schema.templates.name, searchTerm),
            ilike(schema.templates.description, searchTerm)
          )
        );
      }

      // Filter by ratio
      if (params.ratio) {
        conditionsArray.push(eq(schema.templates.ratio, params.ratio));
      }

      // Combine all conditions
      const whereClause = and(...conditionsArray);

      // Count total
      const countResult = await db
        .select({ count: sql<number>`cast(count(*) as int)` })
        .from(schema.templates)
        .where(whereClause);
      
      const total = countResult[0]?.count ?? 0;

      // Get paginated results
      const templates = await db
        .select()
        .from(schema.templates)
        .where(whereClause)
        .orderBy(
          params.order === 'asc'
            ? asc(params.sort === 'name' 
              ? schema.templates.name 
              : params.sort === 'created'
              ? schema.templates.createdAt
              : schema.templates.updatedAt)
            : desc(params.sort === 'name'
              ? schema.templates.name
              : params.sort === 'created'
              ? schema.templates.createdAt
              : schema.templates.updatedAt)
        )
        .limit(params.limit)
        .offset(params.offset);

      logger.info(`[${requestId}] Listed ${templates.length} templates for workspace ${workspaceId}`);
      
      return reply.send({
        success: true,
        data: {
          templates,
          total,
          limit: params.limit,
          offset: params.offset,
        },
      });
    } catch (error) {
      if (error instanceof ValidationError) {
        logger.warn(`[${requestId}] Validation error: ${error.message}`);
        return reply.status(400).send({ error: 'Validation Error', message: error.message });
      }
      if (error instanceof AuthenticationError) {
        logger.warn(`[${requestId}] Authentication error: ${error.message}`);
        return reply.status(401).send({ error: 'Unauthorized', message: error.message });
      }
      // Handle Zod validation errors from schema parsing
      if (error instanceof Error && error.name === 'ZodError') {
        logger.warn(`[${requestId}] Zod validation error`);
        return reply.status(400).send({ 
          error: 'VALIDATION_ERROR', 
          message: 'Invalid request parameters' 
        });
      }
      logger.error(`[${requestId}] Failed to list templates`, error);
      return reply.status(500).send({ error: 'Internal Server Error', message: 'Failed to list templates' });
    }
  });

  // Get template by ID
  app.get('/api/templates/:id', async (request: FastifyRequest, reply: FastifyReply) => {
    const requestId = generateRequestId();
    
    try {
      const { workspaceId } = await getAuthContext(request, reply);
      const { id } = request.params as { id: string };

      if (!id.match(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i)) {
        throw new ValidationError('Invalid template ID format');
      }

      const db = getDbFromRequest(request);
      const template = await db
        .select()
        .from(schema.templates)
        .where(
          and(
            eq(schema.templates.id, id),
            or(
              eq(schema.templates.workspaceId, workspaceId),
              isNull(schema.templates.workspaceId)
            ),
            isNull(schema.templates.deletedAt)
          )
        )
        .limit(1);

      if (template.length === 0) {
        throw new NotFoundError('Template not found');
      }

      logger.info(`[${requestId}] Retrieved template ${id}`);
      
      return reply.send({
        success: true,
        data: template[0],
      });
    } catch (error) {
      logger.error(`[${requestId}] Failed to get template`, error);
      if (error instanceof ValidationError) {
        return reply.status(400).send({ error: 'Validation Error', message: error.message });
      }
      if (error instanceof AuthenticationError) {
        return reply.status(401).send({ error: 'Unauthorized', message: error.message });
      }
      if (error instanceof NotFoundError) {
        return reply.status(404).send({ error: 'Not Found', message: error.message });
      }
      return reply.status(500).send({ error: 'Internal Server Error', message: 'Failed to get template' });
    }
  });

  // Create template
  app.post('/api/templates', async (request: FastifyRequest, reply: FastifyReply) => {
    const requestId = generateRequestId();
    
    try {
      const { userId, workspaceId } = await getAuthContext(request, reply);
      const body = CreateTemplateSchema.parse(request.body);

      const db = getDbFromRequest(request);

      // Check if template name already exists in workspace
      const existing = await db
        .select()
        .from(schema.templates)
        .where(
          and(
            eq(schema.templates.workspaceId, workspaceId),
            eq(schema.templates.name, body.name),
            isNull(schema.templates.deletedAt)
          )
        )
        .limit(1);

      if (existing.length > 0) {
        throw new ConflictError('Template with this name already exists in your workspace');
      }

      const template = await db
        .insert(schema.templates)
        .values({
          workspaceId,
          name: body.name,
          description: body.description,
          ratio: body.ratio,
          duration: body.duration,
          fps: body.fps,
          tags: body.tags,
          scene: body.scene,
          createdByUserId: userId,
          isBuiltIn: false,
        })
        .returning();

      logger.info(`[${requestId}] Created template ${template[0].id} in workspace ${workspaceId}`);
      
      return reply.status(201).send({
        success: true,
        data: template[0],
      });
    } catch (error) {
      logger.error(`[${requestId}] Failed to create template`, error);
      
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
      if (error instanceof ConflictError) {
        return reply.status(409).send({ error: 'Conflict', message: error.message });
      }
      return reply.status(500).send({ error: 'Internal Server Error', message: 'Failed to create template' });
    }
  });

  // Update template
  app.patch('/api/templates/:id', async (request: FastifyRequest, reply: FastifyReply) => {
    const requestId = generateRequestId();
    
    try {
      const { workspaceId } = await getAuthContext(request, reply);
      const { id } = request.params as { id: string };
      const body = UpdateTemplateSchema.parse(request.body);

      if (!id.match(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i)) {
        throw new ValidationError('Invalid template ID format');
      }

      const db = getDbFromRequest(request);

      // Verify template exists and belongs to workspace
      const template = await db
        .select()
        .from(schema.templates)
        .where(
          and(
            eq(schema.templates.id, id),
            eq(schema.templates.workspaceId, workspaceId),
            isNull(schema.templates.deletedAt)
          )
        )
        .limit(1);

      if (template.length === 0) {
        throw new NotFoundError('Template not found');
      }

      // If renaming, check for conflicts
      if (body.name && body.name !== template[0].name) {
        const existing = await db
          .select()
          .from(schema.templates)
          .where(
            and(
              eq(schema.templates.workspaceId, workspaceId),
              eq(schema.templates.name, body.name),
              isNull(schema.templates.deletedAt)
            )
          )
          .limit(1);

        if (existing.length > 0) {
          throw new ConflictError('Template with this name already exists in your workspace');
        }
      }

      const updateData: Record<string, unknown> = {
        updatedAt: new Date(),
      };
      if (body.name !== undefined) updateData.name = body.name;
      if (body.description !== undefined) updateData.description = body.description;
      if (body.tags !== undefined) updateData.tags = body.tags;
      if (body.scene !== undefined) updateData.scene = body.scene;

      const updated = await db
        .update(schema.templates)
        .set(updateData)
        .where(eq(schema.templates.id, id))
        .returning();

      logger.info(`[${requestId}] Updated template ${id}`);
      
      return reply.send({
        success: true,
        data: updated[0],
      });
    } catch (error) {
      logger.error(`[${requestId}] Failed to update template`, error);
      if (error instanceof ValidationError) {
        return reply.status(400).send({ error: 'Validation Error', message: error.message });
      }
      if (error instanceof AuthenticationError) {
        return reply.status(401).send({ error: 'Unauthorized', message: error.message });
      }
      if (error instanceof NotFoundError) {
        return reply.status(404).send({ error: 'Not Found', message: error.message });
      }
      if (error instanceof ConflictError) {
        return reply.status(409).send({ error: 'Conflict', message: error.message });
      }
      return reply.status(500).send({ error: 'Internal Server Error', message: 'Failed to update template' });
    }
  });

  // Delete template (soft delete)
  app.delete('/api/templates/:id', async (request: FastifyRequest, reply: FastifyReply) => {
    const requestId = generateRequestId();
    
    try {
      const { workspaceId } = await getAuthContext(request, reply);
      const { id } = request.params as { id: string };

      if (!id.match(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i)) {
        throw new ValidationError('Invalid template ID format');
      }

      const db = getDbFromRequest(request);

      // Verify template exists and belongs to workspace
      const template = await db
        .select()
        .from(schema.templates)
        .where(
          and(
            eq(schema.templates.id, id),
            eq(schema.templates.workspaceId, workspaceId),
            isNull(schema.templates.deletedAt)
          )
        )
        .limit(1);

      if (template.length === 0) {
        throw new NotFoundError('Template not found');
      }

      // Soft delete
      await db
        .update(schema.templates)
        .set({ deletedAt: new Date() })
        .where(eq(schema.templates.id, id));

      logger.info(`[${requestId}] Deleted template ${id}`);
      
      return reply.send({
        success: true,
        data: { id },
      });
    } catch (error) {
      logger.error(`[${requestId}] Failed to delete template`, error);
      if (error instanceof ValidationError) {
        return reply.status(400).send({ error: 'Validation Error', message: error.message });
      }
      if (error instanceof AuthenticationError) {
        return reply.status(401).send({ error: 'Unauthorized', message: error.message });
      }
      if (error instanceof NotFoundError) {
        return reply.status(404).send({ error: 'Not Found', message: error.message });
      }
      return reply.status(500).send({ error: 'Internal Server Error', message: 'Failed to delete template' });
    }
  });

  // Save project as template
  app.post('/api/projects/:projectId/save-as-template', async (request: FastifyRequest, reply: FastifyReply) => {
    const requestId = generateRequestId();
    
    try {
      const { userId, workspaceId } = await getAuthContext(request, reply);
      const { projectId } = request.params as { projectId: string };
      const body = SaveProjectAsTemplateSchema.parse(request.body);

      if (!projectId.match(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i)) {
        throw new ValidationError('Invalid project ID format');
      }

      const db = getDbFromRequest(request);

      // Get project
      const project = await db
        .select()
        .from(schema.projects)
        .where(
          and(
            eq(schema.projects.id, projectId),
            eq(schema.projects.workspaceId, workspaceId),
            isNull(schema.projects.deletedAt)
          )
        )
        .limit(1);

      if (project.length === 0) {
        throw new NotFoundError('Project not found');
      }

      // Check if template name already exists
      const existing = await db
        .select()
        .from(schema.templates)
        .where(
          and(
            eq(schema.templates.workspaceId, workspaceId),
            eq(schema.templates.name, body.templateName),
            isNull(schema.templates.deletedAt)
          )
        )
        .limit(1);

      if (existing.length > 0) {
        throw new ConflictError('Template with this name already exists in your workspace');
      }

      const template = await db
        .insert(schema.templates)
        .values({
          workspaceId: body.makePublic ? null : workspaceId,
          name: body.templateName,
          description: body.description,
          ratio: project[0].ratio,
          duration: project[0].duration,
          fps: project[0].fps,
          tags: body.tags,
          scene: project[0].scene,
          createdByUserId: userId,
          isBuiltIn: false,
        })
        .returning();

      logger.info(`[${requestId}] Saved project ${projectId} as template ${template[0].id}`);
      
      return reply.status(201).send({
        success: true,
        data: template[0],
      });
    } catch (error) {
      logger.error(`[${requestId}] Failed to save project as template`, error);
      if (error instanceof ValidationError) {
        return reply.status(400).send({ error: 'Validation Error', message: error.message });
      }
      if (error instanceof AuthenticationError) {
        return reply.status(401).send({ error: 'Unauthorized', message: error.message });
      }
      if (error instanceof NotFoundError) {
        return reply.status(404).send({ error: 'Not Found', message: error.message });
      }
      if (error instanceof ConflictError) {
        return reply.status(409).send({ error: 'Conflict', message: error.message });
      }
      return reply.status(500).send({ error: 'Internal Server Error', message: 'Failed to save project as template' });
    }
  });

  // Create project from template
  app.post('/api/templates/:templateId/use', async (request: FastifyRequest, reply: FastifyReply) => {
    const requestId = generateRequestId();
    
    try {
      const { workspaceId } = await getAuthContext(request, reply);
      const { templateId } = request.params as { templateId: string };
      const { projectTitle } = request.body as { projectTitle?: string };

      if (!templateId.match(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i)) {
        throw new ValidationError('Invalid template ID format');
      }

      if (!projectTitle || projectTitle.trim().length === 0) {
        throw new ValidationError('Project title is required');
      }

      const db = getDbFromRequest(request);

      // Get template
      const template = await db
        .select()
        .from(schema.templates)
        .where(
          and(
            eq(schema.templates.id, templateId),
            or(
              eq(schema.templates.workspaceId, workspaceId),
              isNull(schema.templates.workspaceId)
            ),
            isNull(schema.templates.deletedAt)
          )
        )
        .limit(1);

      if (template.length === 0) {
        throw new NotFoundError('Template not found');
      }

      // Create project from template
      const project = await db
        .insert(schema.projects)
        .values({
          workspaceId,
          title: projectTitle.trim(),
          ratio: template[0].ratio,
          duration: template[0].duration,
          fps: template[0].fps,
          tags: template[0].tags,
          scene: template[0].scene,
        })
        .returning();

      logger.info(`[${requestId}] Created project ${project[0].id} from template ${templateId}`);
      
      return reply.status(201).send({
        success: true,
        data: project[0],
      });
    } catch (error) {
      logger.error(`[${requestId}] Failed to create project from template`, error);
      
      if (error instanceof ValidationError) {
        return reply.status(400).send({ error: 'Validation Error', message: error.message });
      }
      
      // Handle Zod validation errors
      if (error instanceof Error && error.name === 'ZodError') {
        const zodError = error as { errors?: unknown[] };
        logger.warn('Validation error', { requestId });
        return reply.status(400).send({
          error: 'VALIDATION_ERROR',
          message: 'Invalid request data',
          details: zodError.errors,
        });
      }
      if (error instanceof AuthenticationError) {
        return reply.status(401).send({ error: 'Unauthorized', message: error.message });
      }
      if (error instanceof NotFoundError) {
        return reply.status(404).send({ error: 'Not Found', message: error.message });
      }
      return reply.status(500).send({ error: 'Internal Server Error', message: 'Failed to create project from template' });
    }
  });
}

