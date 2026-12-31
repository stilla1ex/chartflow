import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import Fastify, { FastifyInstance } from 'fastify';
import cors from '@fastify/cors';
import { drizzle } from 'drizzle-orm/node-postgres';
import * as schema from '../src/db/schema';
import { setupProjectRoutes } from '../src/routes/projects';
import { setupTemplateRoutes } from '../src/routes/templates';
import { setupPatternRoutes } from '../src/routes/patterns';
import { setupSettingsRoutes } from '../src/routes/settings';
import { getTestDb } from './setup';
import { eq } from 'drizzle-orm';

let app: FastifyInstance;
let db: ReturnType<typeof drizzle>;

// Helper to create a test user and session
async function createTestUserAndSession() {
  const pool = await getTestDb();
  const user = await db
    .insert(schema.users)
    .values({
      email: `test-${Date.now()}@example.com`,
      displayName: 'Test User',
      passwordHash: 'hashed_password',
    })
    .returning();

  const workspace = await db
    .insert(schema.workspaces)
    .values({ name: 'Test Workspace' })
    .returning();

  await db.insert(schema.workspaceMembers).values({
    workspaceId: workspace[0].id,
    userId: user[0].id,
    role: 'owner',
  });

  const session = await db
    .insert(schema.sessions)
    .values({
      userId: user[0].id,
      workspaceId: workspace[0].id,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    })
    .returning();

  return {
    userId: user[0].id,
    workspaceId: workspace[0].id,
    sessionId: session[0].id,
  };
}

describe('Phase 2 & 3: Integration Tests (via Routes)', () => {
  beforeAll(async () => {
    const pool = await getTestDb();
    db = drizzle(pool, { schema }) as any;

    app = Fastify({ logger: false });
    await app.register(cors, { origin: 'http://localhost:3000', credentials: true });

    await setupProjectRoutes(app);
    await setupTemplateRoutes(app);
    await setupPatternRoutes(app);
    await setupSettingsRoutes(app);
  });

  afterAll(async () => {
    await app.close();
  });

  beforeEach(async () => {
    // Clear all data
    const pool = await getTestDb();
    await pool.query('DELETE FROM settings');
    await pool.query('DELETE FROM patterns');
    await pool.query('DELETE FROM templates');
    await pool.query('DELETE FROM projects');
    await pool.query('DELETE FROM sessions');
    await pool.query('DELETE FROM workspace_members CASCADE');
    await pool.query('DELETE FROM workspaces');
    await pool.query('DELETE FROM users');
  });

  describe('Projects CRUD', () => {
    it('should create a project', async () => {
      const { sessionId } = await createTestUserAndSession();

      const response = await app.inject({
        method: 'POST',
        url: '/api/projects',
        cookies: { chartflow_session: sessionId },
        payload: {
          title: 'Test Project',
          ratio: '16:9',
          duration: 10000,
          fps: 30,
          tags: ['test'],
        },
      });

      expect(response.statusCode).toBe(201);
      const body = JSON.parse(response.body);
      expect(body.success).toBe(true);
      expect(body.data.title).toBe('Test Project');
    });

    it('should read a project', async () => {
      const { sessionId, workspaceId } = await createTestUserAndSession();

      // Create project
      const createRes = await app.inject({
        method: 'POST',
        url: '/api/projects',
        cookies: { chartflow_session: sessionId },
        payload: {
          title: 'Test Project',
          ratio: '16:9',
          duration: 10000,
          fps: 30,
          tags: [],
        },
      });

      const projectId = JSON.parse(createRes.body).data.id;

      // Get project
      const getRes = await app.inject({
        method: 'GET',
        url: `/api/projects/${projectId}`,
        cookies: { chartflow_session: sessionId },
      });

      expect(getRes.statusCode).toBe(200);
      const body = JSON.parse(getRes.body);
      expect(body.data.id).toBe(projectId);
    });

    it('should duplicate a project', async () => {
      const { sessionId } = await createTestUserAndSession();

      // Create project
      const createRes = await app.inject({
        method: 'POST',
        url: '/api/projects',
        cookies: { chartflow_session: sessionId },
        payload: {
          title: 'Original Project',
          ratio: '16:9',
          duration: 10000,
          fps: 30,
          tags: ['original'],
        },
      });

      const projectId = JSON.parse(createRes.body).data.id;

      // Duplicate project (no body required - frontend may send empty)
      const dupRes = await app.inject({
        method: 'POST',
        url: `/api/projects/${projectId}/duplicate`,
        cookies: { chartflow_session: sessionId },
      });

      expect(dupRes.statusCode).toBe(201);
      const body = JSON.parse(dupRes.body);
      expect(body.success).toBe(true);
      expect(body.data.title).toBe('Original Project (Copy)');
      expect(body.data.id).not.toBe(projectId);
    });

    it('should not access project from another workspace', async () => {
      const { sessionId: session1, workspaceId: ws1 } = await createTestUserAndSession();
      const { sessionId: session2, workspaceId: ws2 } = await createTestUserAndSession();

      // User 1 creates project
      const createRes = await app.inject({
        method: 'POST',
        url: '/api/projects',
        cookies: { chartflow_session: session1 },
        payload: {
          title: 'Private Project',
          ratio: '16:9',
          duration: 10000,
          fps: 30,
          tags: [],
        },
      });

      const projectId = JSON.parse(createRes.body).data.id;

      // User 2 tries to access
      const getRes = await app.inject({
        method: 'GET',
        url: `/api/projects/${projectId}`,
        cookies: { chartflow_session: session2 },
      });

      expect(getRes.statusCode).toBe(404);
    });
  });

  describe('Templates', () => {
    it('should create workspace-scoped template', async () => {
      const { sessionId } = await createTestUserAndSession();

      const response = await app.inject({
        method: 'POST',
        url: '/api/templates',
        cookies: { chartflow_session: sessionId },
        payload: {
          name: 'My Template',
          ratio: '9:16',
          duration: 15000,
          fps: 60,
          tags: [],
          scene: { empty: true },
        },
      });

      expect(response.statusCode).toBe(201);
      const body = JSON.parse(response.body);
      expect(body.success).toBe(true);
      expect(body.data.name).toBe('My Template');
    });

    it('use template should create independent project copy', async () => {
      const { sessionId } = await createTestUserAndSession();

      // Create template
      const templateRes = await app.inject({
        method: 'POST',
        url: '/api/templates',
        cookies: { chartflow_session: sessionId },
        payload: {
          name: 'Template',
          ratio: '9:16',
          duration: 15000,
          fps: 60,
          tags: [],
          scene: { candles: ['test'] },
        },
      });

      const templateId = JSON.parse(templateRes.body).data.id;

      // Use template
      const useRes = await app.inject({
        method: 'POST',
        url: `/api/templates/${templateId}/use`,
        cookies: { chartflow_session: sessionId },
        payload: {
          projectTitle: 'From Template',
        },
      });

      expect(useRes.statusCode).toBe(201);
      const body = JSON.parse(useRes.body);
      expect(body.data.title).toBe('From Template');
      // Project should have independent scene copy
      expect(body.data.scene).toEqual({ candles: ['test'] });
    });
  });

  describe('Patterns', () => {
    it('should create pattern with correct category', async () => {
      const { sessionId } = await createTestUserAndSession();

      const response = await app.inject({
        method: 'POST',
        url: '/api/patterns',
        cookies: { chartflow_session: sessionId },
        payload: {
          name: 'Test Pattern',
          category: 'Market Structure',
          content: { type: 'pattern' },
          tags: [],
        },
      });

      expect(response.statusCode).toBe(201);
      const body = JSON.parse(response.body);
      expect(body.data.category).toBe('Market Structure');
    });

    it('should validate pattern category enum', async () => {
      const { sessionId } = await createTestUserAndSession();

      const response = await app.inject({
        method: 'POST',
        url: '/api/patterns',
        cookies: { chartflow_session: sessionId },
        payload: {
          name: 'Invalid Pattern',
          category: 'invalid_category',
          content: { type: 'pattern' },
          tags: [],
        },
      });

      expect(response.statusCode).toBe(400);
    });

    it('should insert pattern into project with unique IDs', async () => {
      const { sessionId } = await createTestUserAndSession();

      // Create project
      const projectRes = await app.inject({
        method: 'POST',
        url: '/api/projects',
        cookies: { chartflow_session: sessionId },
        payload: {
          title: 'Test Project',
          ratio: '16:9',
          duration: 10000,
          fps: 30,
          tags: [],
        },
      });

      const projectId = JSON.parse(projectRes.body).data.id;

      // Create pattern and insert into project
      const insertRes = await app.inject({
        method: 'POST',
        url: `/api/projects/${projectId}/patterns`,
        cookies: { chartflow_session: sessionId },
        payload: {
          pattern: {
            name: 'Pattern 1',
            category: 'Market Structure',
            content: { type: 'pattern' },
          },
          position: { x: 100, y: 100 },
        },
      });

      expect(insertRes.statusCode).toBe(201);
      const body = JSON.parse(insertRes.body);
      expect(body.data.id).toBeDefined();
      expect(body.data.id).toHaveLength(36); // UUID length
    });

    it('should not access pattern from another workspace', async () => {
      const { sessionId: session1 } = await createTestUserAndSession();
      const { sessionId: session2 } = await createTestUserAndSession();

      // User 1 creates pattern
      const createRes = await app.inject({
        method: 'POST',
        url: '/api/patterns',
        cookies: { chartflow_session: session1 },
        payload: {
          name: 'Private Pattern',
          category: 'Market Structure',
          content: { type: 'pattern' },
          tags: [],
        },
      });

      const patternId = JSON.parse(createRes.body).data.id;

      // User 2 tries to access
      const getRes = await app.inject({
        method: 'GET',
        url: `/api/patterns/${patternId}`,
        cookies: { chartflow_session: session2 },
      });

      expect(getRes.statusCode).toBe(404);
    });
  });

  describe('Settings', () => {
    it('should validate settings values', async () => {
      const { sessionId } = await createTestUserAndSession();

      const response = await app.inject({
        method: 'PUT',
        url: '/api/settings',
        cookies: { chartflow_session: sessionId },
        payload: {
          theme: 'invalid_theme',
          defaultRatio: '16:9',
          defaultFps: 30,
        },
      });

      expect(response.statusCode).toBe(400);
    });

    it('should create default settings', async () => {
      const { sessionId } = await createTestUserAndSession();

      const response = await app.inject({
        method: 'GET',
        url: '/api/settings',
        cookies: { chartflow_session: sessionId },
      });

      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.body);
      expect(body.data.theme).toBe('dark');
      expect(body.data.defaultRatio).toBe('16:9');
    });
  });
});
