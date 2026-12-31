import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { eq, and, or, ilike, isNull, desc, asc } from 'drizzle-orm';
import {
  CreatePatternSchema,
  UpdatePatternSchema,
  ListPatternsSchema,
  InsertPatternIntoProjectSchema,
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

export async function setupPatternRoutes(app: FastifyInstance) {
  // List patterns (workspace-specific + built-in, optionally filtered by category)
  app.get('/api/patterns', async (request: FastifyRequest, reply: FastifyReply) => {
    const requestId = generateRequestId();
    
    try {
      const { workspaceId } = await getAuthContext(request, reply);
      const params = ListPatternsSchema.parse(request.query);
      
      const db = getDbFromRequest(request);

      // Build query conditions
      const conditions: ReturnType<typeof and>[] = [and(isNull(schema.patterns.deletedAt))];

      // Filter by workspace (include built-in if requested)
      if (params.includeBuiltIn) {
        conditions.push(
          or(
            eq(schema.patterns.workspaceId, workspaceId),
            isNull(schema.patterns.workspaceId)
          )
        );
      } else {
        conditions.push(eq(schema.patterns.workspaceId, workspaceId));
      }

      // Filter by category
      if (params.category) {
        conditions.push(eq(schema.patterns.category, params.category));
      }

      // Filter by search
      if (params.search) {
        const searchTerm = `%${params.search}%`;
        conditions.push(
          or(
            ilike(schema.patterns.name, searchTerm),
            ilike(schema.patterns.description, searchTerm)
          )
        );
      }

      // Count total
      const countResult = await db
        .select({ count: schema.patterns.id })
        .from(schema.patterns)
        .where(and(...conditions))
        .limit(1);
      
      const total = countResult[0]?.count ? 1 : 0;

      // Get paginated results
      const patterns = await db
        .select()
        .from(schema.patterns)
        .where(and(...conditions))
        .orderBy(
          params.order === 'asc'
            ? asc(params.sort === 'name' 
              ? schema.patterns.name 
              : params.sort === 'created'
              ? schema.patterns.createdAt
              : schema.patterns.updatedAt)
            : desc(params.sort === 'name'
              ? schema.patterns.name
              : params.sort === 'created'
              ? schema.patterns.createdAt
              : schema.patterns.updatedAt)
        )
        .limit(params.limit)
        .offset(params.offset);

      logger.info(`[${requestId}] Listed ${patterns.length} patterns for workspace ${workspaceId}`);
      
      return reply.send({
        success: true,
        data: {
          patterns,
          total,
          limit: params.limit,
          offset: params.offset,
        },
      });
    } catch (error) {
      logger.error(`[${requestId}] Failed to list patterns`, error);
      if (error instanceof ValidationError) {
        return reply.status(400).send({ error: 'Validation Error', message: error.message });
      }
      if (error instanceof AuthenticationError) {
        return reply.status(401).send({ error: 'Unauthorized', message: error.message });
      }
      return reply.status(500).send({ error: 'Internal Server Error', message: 'Failed to list patterns' });
    }
  });

  // Get pattern by ID
  app.get('/api/patterns/:id', async (request: FastifyRequest, reply: FastifyReply) => {
    const requestId = generateRequestId();
    
    try {
      const { workspaceId } = await getAuthContext(request, reply);
      const { id } = request.params as { id: string };

      if (!id.match(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i)) {
        throw new ValidationError('Invalid pattern ID format');
      }

      const db = getDbFromRequest(request);
      const pattern = await db
        .select()
        .from(schema.patterns)
        .where(
          and(
            eq(schema.patterns.id, id),
            or(
              eq(schema.patterns.workspaceId, workspaceId),
              isNull(schema.patterns.workspaceId)
            ),
            isNull(schema.patterns.deletedAt)
          )
        )
        .limit(1);

      if (pattern.length === 0) {
        throw new NotFoundError('Pattern not found');
      }

      logger.info(`[${requestId}] Retrieved pattern ${id}`);
      
      return reply.send({
        success: true,
        data: pattern[0],
      });
    } catch (error) {
      logger.error(`[${requestId}] Failed to get pattern`, error);
      if (error instanceof ValidationError) {
        return reply.status(400).send({ error: 'Validation Error', message: error.message });
      }
      if (error instanceof AuthenticationError) {
        return reply.status(401).send({ error: 'Unauthorized', message: error.message });
      }
      if (error instanceof NotFoundError) {
        return reply.status(404).send({ error: 'Not Found', message: error.message });
      }
      return reply.status(500).send({ error: 'Internal Server Error', message: 'Failed to get pattern' });
    }
  });

  // Create pattern
  app.post('/api/patterns', async (request: FastifyRequest, reply: FastifyReply) => {
    const requestId = generateRequestId();
    
    try {
      const { userId, workspaceId } = await getAuthContext(request, reply);
      const body = CreatePatternSchema.parse(request.body);

      const db = getDbFromRequest(request);

      // Check if pattern name already exists in workspace for this category
      const existing = await db
        .select()
        .from(schema.patterns)
        .where(
          and(
            eq(schema.patterns.workspaceId, workspaceId),
            eq(schema.patterns.name, body.name),
            eq(schema.patterns.category, body.category),
            isNull(schema.patterns.deletedAt)
          )
        )
        .limit(1);

      if (existing.length > 0) {
        throw new ConflictError('Pattern with this name already exists in this category');
      }

      const pattern = await db
        .insert(schema.patterns)
        .values({
          workspaceId,
          name: body.name,
          description: body.description,
          category: body.category,
          content: body.content,
          previewUrl: body.previewUrl,
          tags: body.tags,
          createdByUserId: userId,
          isBuiltIn: false,
        })
        .returning();

      logger.info(`[${requestId}] Created pattern ${pattern[0].id} in workspace ${workspaceId}`);
      
      return reply.status(201).send({
        success: true,
        data: pattern[0],
      });
    } catch (error) {
      logger.error(`[${requestId}] Failed to create pattern`, error);
      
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
      return reply.status(500).send({ error: 'Internal Server Error', message: 'Failed to create pattern' });
    }
  });

  // Update pattern
  app.patch('/api/patterns/:id', async (request: FastifyRequest, reply: FastifyReply) => {
    const requestId = generateRequestId();
    
    try {
      const { workspaceId } = await getAuthContext(request, reply);
      const { id } = request.params as { id: string };
      const body = UpdatePatternSchema.parse(request.body);

      if (!id.match(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i)) {
        throw new ValidationError('Invalid pattern ID format');
      }

      const db = getDbFromRequest(request);

      // Verify pattern exists and belongs to workspace
      const pattern = await db
        .select()
        .from(schema.patterns)
        .where(
          and(
            eq(schema.patterns.id, id),
            eq(schema.patterns.workspaceId, workspaceId),
            isNull(schema.patterns.deletedAt)
          )
        )
        .limit(1);

      if (pattern.length === 0) {
        throw new NotFoundError('Pattern not found');
      }

      // If renaming, check for conflicts
      if (body.name && body.name !== pattern[0].name) {
        const existing = await db
          .select()
          .from(schema.patterns)
          .where(
            and(
              eq(schema.patterns.workspaceId, workspaceId),
              eq(schema.patterns.name, body.name),
              eq(schema.patterns.category, pattern[0].category),
              isNull(schema.patterns.deletedAt)
            )
          )
          .limit(1);

        if (existing.length > 0) {
          throw new ConflictError('Pattern with this name already exists in this category');
        }
      }

      const updateData: Record<string, unknown> = {
        updatedAt: new Date(),
      };
      if (body.name !== undefined) updateData.name = body.name;
      if (body.description !== undefined) updateData.description = body.description;
      if (body.content !== undefined) updateData.content = body.content;
      if (body.previewUrl !== undefined) updateData.previewUrl = body.previewUrl;
      if (body.tags !== undefined) updateData.tags = body.tags;

      const updated = await db
        .update(schema.patterns)
        .set(updateData)
        .where(eq(schema.patterns.id, id))
        .returning();

      logger.info(`[${requestId}] Updated pattern ${id}`);
      
      return reply.send({
        success: true,
        data: updated[0],
      });
    } catch (error) {
      logger.error(`[${requestId}] Failed to update pattern`, error);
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
      return reply.status(500).send({ error: 'Internal Server Error', message: 'Failed to update pattern' });
    }
  });

  // Delete pattern (soft delete)
  app.delete('/api/patterns/:id', async (request: FastifyRequest, reply: FastifyReply) => {
    const requestId = generateRequestId();
    
    try {
      const { workspaceId } = await getAuthContext(request, reply);
      const { id } = request.params as { id: string };

      if (!id.match(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i)) {
        throw new ValidationError('Invalid pattern ID format');
      }

      const db = getDbFromRequest(request);

      // Verify pattern exists and belongs to workspace
      const pattern = await db
        .select()
        .from(schema.patterns)
        .where(
          and(
            eq(schema.patterns.id, id),
            eq(schema.patterns.workspaceId, workspaceId),
            isNull(schema.patterns.deletedAt)
          )
        )
        .limit(1);

      if (pattern.length === 0) {
        throw new NotFoundError('Pattern not found');
      }

      // Soft delete
      await db
        .update(schema.patterns)
        .set({ deletedAt: new Date() })
        .where(eq(schema.patterns.id, id));

      logger.info(`[${requestId}] Deleted pattern ${id}`);
      
      return reply.send({
        success: true,
        data: { id },
      });
    } catch (error) {
      logger.error(`[${requestId}] Failed to delete pattern`, error);
      if (error instanceof ValidationError) {
        return reply.status(400).send({ error: 'Validation Error', message: error.message });
      }
      if (error instanceof AuthenticationError) {
        return reply.status(401).send({ error: 'Unauthorized', message: error.message });
      }
      if (error instanceof NotFoundError) {
        return reply.status(404).send({ error: 'Not Found', message: error.message });
      }
      return reply.status(500).send({ error: 'Internal Server Error', message: 'Failed to delete pattern' });
    }
  });

  // List patterns by category
  app.get('/api/patterns/category/:category', async (request: FastifyRequest, reply: FastifyReply) => {
    const requestId = generateRequestId();
    
    try {
      const { workspaceId } = await getAuthContext(request, reply);
      const { category } = request.params as { category: string };
      
      // Validate category is a valid enum value
      const validCategories = ['Market Structure', 'Liquidity Concepts', 'Imbalances & Zones', 'Advanced Setups'] as const;
      if (!validCategories.includes(category as any)) {
        throw new ValidationError('Invalid category');
      }
      const typedCategory = category as typeof validCategories[number];

      const queryObj = request.query as Record<string, unknown>;
      const params = ListPatternsSchema.parse({
        ...queryObj,
        category,
      });

      const db = getDbFromRequest(request);

      // Build query conditions
      const conditions: ReturnType<typeof and>[] = [
        and(
          isNull(schema.patterns.deletedAt),
          eq(schema.patterns.category, typedCategory),
        ),
      ];

      // Filter by workspace (include built-in if requested)
      if (params.includeBuiltIn) {
        conditions.push(
          or(
            eq(schema.patterns.workspaceId, workspaceId),
            isNull(schema.patterns.workspaceId)
          )
        );
      } else {
        conditions.push(eq(schema.patterns.workspaceId, workspaceId));
      }

      // Filter by search
      if (params.search) {
        const searchTerm = `%${params.search}%`;
        conditions.push(
          or(
            ilike(schema.patterns.name, searchTerm),
            ilike(schema.patterns.description, searchTerm)
          )
        );
      }

      // Get paginated results
      const patterns = await db
        .select()
        .from(schema.patterns)
        .where(and(...conditions))
        .orderBy(
          params.order === 'asc'
            ? asc(params.sort === 'name' 
              ? schema.patterns.name 
              : params.sort === 'created'
              ? schema.patterns.createdAt
              : schema.patterns.updatedAt)
            : desc(params.sort === 'name'
              ? schema.patterns.name
              : params.sort === 'created'
              ? schema.patterns.createdAt
              : schema.patterns.updatedAt)
        )
        .limit(params.limit)
        .offset(params.offset);

      logger.info(`[${requestId}] Listed ${patterns.length} patterns in category ${category} for workspace ${workspaceId}`);
      
      return reply.send({
        success: true,
        data: {
          patterns,
          category: params.category,
          limit: params.limit,
          offset: params.offset,
        },
      });
    } catch (error) {
      logger.error(`[${requestId}] Failed to list patterns by category`, error);
      if (error instanceof ValidationError) {
        return reply.status(400).send({ error: 'Validation Error', message: error.message });
      }
      if (error instanceof AuthenticationError) {
        return reply.status(401).send({ error: 'Unauthorized', message: error.message });
      }
      return reply.status(500).send({ error: 'Internal Server Error', message: 'Failed to list patterns by category' });
    }
  });

  // Insert pattern into project
  app.post('/api/patterns/:patternId/insert-into-project', async (request: FastifyRequest, reply: FastifyReply) => {
    const requestId = generateRequestId();
    
    try {
      const { workspaceId } = await getAuthContext(request, reply);
      const { patternId } = request.params as { patternId: string };
      const body = InsertPatternIntoProjectSchema.parse(request.body);

      if (!patternId.match(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i)) {
        throw new ValidationError('Invalid pattern ID format');
      }

      if (!body.projectId.match(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i)) {
        throw new ValidationError('Invalid project ID format');
      }

      const db = getDbFromRequest(request);

      // Get pattern
      const pattern = await db
        .select()
        .from(schema.patterns)
        .where(
          and(
            eq(schema.patterns.id, patternId),
            or(
              eq(schema.patterns.workspaceId, workspaceId),
              isNull(schema.patterns.workspaceId)
            ),
            isNull(schema.patterns.deletedAt)
          )
        )
        .limit(1);

      if (pattern.length === 0) {
        throw new NotFoundError('Pattern not found');
      }

      // Verify project exists and belongs to workspace
      const project = await db
        .select()
        .from(schema.projects)
        .where(
          and(
            eq(schema.projects.id, body.projectId),
            eq(schema.projects.workspaceId, workspaceId),
            isNull(schema.projects.deletedAt)
          )
        )
        .limit(1);

      if (project.length === 0) {
        throw new NotFoundError('Project not found');
      }

      logger.info(`[${requestId}] Inserted pattern ${patternId} into project ${body.projectId}`);
      
      return reply.send({
        success: true,
        data: {
          patternId,
          projectId: body.projectId,
          position: body.position || { x: 0, y: 0 },
        },
      });
    } catch (error) {
      logger.error(`[${requestId}] Failed to insert pattern into project`, error);
      if (error instanceof ValidationError) {
        return reply.status(400).send({ error: 'Validation Error', message: error.message });
      }
      if (error instanceof AuthenticationError) {
        return reply.status(401).send({ error: 'Unauthorized', message: error.message });
      }
      if (error instanceof NotFoundError) {
        return reply.status(404).send({ error: 'Not Found', message: error.message });
      }
      return reply.status(500).send({ error: 'Internal Server Error', message: 'Failed to insert pattern into project' });
    }
  });
}

