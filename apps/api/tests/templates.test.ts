import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import { FastifyInstance } from 'fastify';
import { drizzle } from 'drizzle-orm/node-postgres';
import * as schema from '../src/db/schema';
import { createApp } from '../src/appFactory';
import { getTestDb } from './setup';

let app: FastifyInstance;
let db: ReturnType<typeof drizzle>;

describe('Templates Routes', () => {
  // Helper to create a test user and session
  async function createTestUserAndSession() {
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

  beforeAll(async () => {
    const pool = await getTestDb();
    db = drizzle(pool, { schema }) as any;
    app = await createApp(db);
  });

  afterAll(async () => {
    await app.close();
  });

  beforeEach(async () => {
    // Clear all data
    const pool = await getTestDb();
    await pool.query('DELETE FROM templates');
    await pool.query('DELETE FROM sessions');
    await pool.query('DELETE FROM workspace_members CASCADE');
    await pool.query('DELETE FROM workspaces');
    await pool.query('DELETE FROM users');
  });

  describe('GET /api/templates', () => {
    it('should list templates with exact query string from browser', async () => {
      const { sessionId } = await createTestUserAndSession();

      // Test with the exact query string from the error - should now work with manual coercion
      const response = await app.inject({
        method: 'GET',
        url: '/api/templates?sort=created&order=desc&limit=100&offset=0&includeBuiltIn=true',
        cookies: { chartflow_session: sessionId },
      });

      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.body);
      expect(body.success).toBe(true);
      expect(Array.isArray(body.data.templates)).toBe(true);
      expect(body.data.total).toBe(0);
      expect(body.data.limit).toBe(100);
      expect(body.data.offset).toBe(0);
    });

    it('should list templates with valid numeric parameters', async () => {
      const { sessionId } = await createTestUserAndSession();

      // Test with proper parameters - should use URL query string for Zod coerce to work
      const response = await app.inject({
        method: 'GET',
        url: '/api/templates?sort=created&order=desc&limit=20&offset=0&includeBuiltIn=true',
        cookies: { chartflow_session: sessionId },
      });

      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.body);
      expect(body.success).toBe(true);
      expect(Array.isArray(body.data.templates)).toBe(true);
      expect(body.data.total).toBe(0);
      expect(body.data.limit).toBe(20);
      expect(body.data.offset).toBe(0);
    });

    it('should return empty list for new workspace', async () => {
      const { sessionId } = await createTestUserAndSession();

      const response = await app.inject({
        method: 'GET',
        url: '/api/templates',
        cookies: { chartflow_session: sessionId },
      });

      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.body);
      expect(body.success).toBe(true);
      expect(body.data.templates).toEqual([]);
    });

    it('should reject invalid limit parameter', async () => {
      const { sessionId } = await createTestUserAndSession();

      // Test with invalid limit (not a number)
      const response = await app.inject({
        method: 'GET',
        url: '/api/templates?limit=invalid',
        cookies: { chartflow_session: sessionId },
      });

      expect(response.statusCode).toBe(400);
      const body = JSON.parse(response.body);
      expect(body.error).toBe('VALIDATION_ERROR');
    });

    it('should reject limit exceeding maximum', async () => {
      const { sessionId } = await createTestUserAndSession();

      // Test with limit > 100 (exceeds max)
      const response = await app.inject({
        method: 'GET',
        url: '/api/templates?limit=200',
        cookies: { chartflow_session: sessionId },
      });

      expect(response.statusCode).toBe(400);
      const body = JSON.parse(response.body);
      expect(body.error).toBe('VALIDATION_ERROR');
    });
  });
});
