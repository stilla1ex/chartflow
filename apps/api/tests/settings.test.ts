import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { FastifyInstance } from 'fastify';
import { drizzle } from 'drizzle-orm/node-postgres';
import * as schema from '../src/db/schema';
import { createApp } from '../src/appFactory';
import { getTestDb, resetTestDb } from './setup';

let app: FastifyInstance;
let db: ReturnType<typeof drizzle>;
let sessionCookie: string = '';

describe('Settings Routes', () => {
  let userId: string = '';
  let workspaceId: string = '';

  // Helper to create a test user and session
  async function createTestUserAndSession() {
  const user = await db
    .insert(schema.users)
    .values({
      email: `settings-test-${Date.now()}@example.com`,
      displayName: 'Settings Tester',
      passwordHash: 'hashed_password',
    })
    .returning();

  const workspace = await db
    .insert(schema.workspaces)
    .values({ name: 'Settings Test Workspace' })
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
    // Note: resetTestDb and migrations are run by setup.ts beforeAll
    const pool = await getTestDb();
    db = drizzle(pool, { schema }) as any;
    app = await createApp();

    const testUser = await createTestUserAndSession();
    userId = testUser.userId;
    workspaceId = testUser.workspaceId;
    sessionCookie = testUser.sessionId;
  });

  afterAll(async () => {
    await app.close();
  });

  describe('GET /api/settings', () => {
    it('should require authentication', async () => {
      const res = await app.inject({
        method: 'GET',
        url: '/api/settings',
      });

      expect(res.statusCode).toBe(401);
    });
  });

  describe('POST /api/settings', () => {
    it('should require authentication', async () => {
      const res = await app.inject({
        method: 'POST',
        url: '/api/settings',
        payload: {
          theme: 'light',
        },
      });

      expect(res.statusCode).toBe(401);
    });
  });

  describe('POST /api/settings/reset', () => {
    it('should require authentication', async () => {
      const res = await app.inject({
        method: 'POST',
        url: '/api/settings/reset',
      });

      expect(res.statusCode).toBe(401);
    });
  });
});
