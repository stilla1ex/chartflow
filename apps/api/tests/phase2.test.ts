import { describe, it, expect, beforeEach } from 'vitest';
import { Pool } from 'pg';
import { drizzle } from 'drizzle-orm/node-postgres';
import * as schema from '../src/db/schema';
import { eq, and, isNull } from 'drizzle-orm';
import { getTestDb, resetTestDb } from './setup';

describe('Phase 2: Projects CRUD', () => {
  let db: ReturnType<typeof drizzle>;
  let testUserId: string;
  let testWorkspaceId: string;

  beforeEach(async () => {
    // Clear data from tables (don't drop tables - they were created in setup.ts)
    const pool = await getTestDb();
    db = drizzle(pool, { schema }) as any;

    // Clear existing test data
    await pool.query('DELETE FROM settings');
    await pool.query('DELETE FROM patterns');
    await pool.query('DELETE FROM templates');
    await pool.query('DELETE FROM projects');
    await pool.query('DELETE FROM workspace_members CASCADE');
    await pool.query('DELETE FROM workspaces');
    await pool.query('DELETE FROM users');

    // Create test user and workspace
    const user = await db
      .insert(schema.users)
      .values({
        email: `test-${Date.now()}@example.com`,
        displayName: 'Test User',
        passwordHash: 'hashed_password',
      })
      .returning();

    testUserId = user[0].id;

    const workspace = await db
      .insert(schema.workspaces)
      .values({ name: 'Test Workspace' })
      .returning();

    testWorkspaceId = workspace[0].id;

    // Add user to workspace
    await db.insert(schema.workspaceMembers).values({
      workspaceId: testWorkspaceId,
      userId: testUserId,
      role: 'owner',
    });
  });

  it('should create a project', async () => {
    const project = await db
      .insert(schema.projects)
      .values({
        workspaceId: testWorkspaceId,
        title: 'Test Project',
        ratio: '16:9',
        duration: 10000,
        fps: 30,
        tags: ['test'],
        scene: { empty: true },
      })
      .returning();

    expect(project).toHaveLength(1);
    expect(project[0].title).toBe('Test Project');
    expect(project[0].workspaceId).toBe(testWorkspaceId);
  });

  it('should read a project', async () => {
    const created = await db
      .insert(schema.projects)
      .values({
        workspaceId: testWorkspaceId,
        title: 'Read Test',
        ratio: '16:9',
        duration: 10000,
        fps: 30,
        tags: [],
        scene: {},
      })
      .returning();

    const retrieved = await db
      .select()
      .from(schema.projects)
      .where(eq(schema.projects.id, created[0].id))
      .limit(1);

    expect(retrieved).toHaveLength(1);
    expect(retrieved[0].title).toBe('Read Test');
  });

  it('should update a project', async () => {
    const created = await db
      .insert(schema.projects)
      .values({
        workspaceId: testWorkspaceId,
        title: 'Original Title',
        ratio: '16:9',
        duration: 10000,
        fps: 30,
        tags: [],
        scene: {},
      })
      .returning();

    const updated = await db
      .update(schema.projects)
      .set({ title: 'Updated Title', updatedAt: new Date() })
      .where(eq(schema.projects.id, created[0].id))
      .returning();

    expect(updated[0].title).toBe('Updated Title');
  });

  it('should delete a project (soft delete)', async () => {
    const created = await db
      .insert(schema.projects)
      .values({
        workspaceId: testWorkspaceId,
        title: 'Delete Test',
        ratio: '16:9',
        duration: 10000,
        fps: 30,
        tags: [],
        scene: {},
      })
      .returning();

    // Soft delete
    const deleted = await db
      .update(schema.projects)
      .set({ deletedAt: new Date() })
      .where(eq(schema.projects.id, created[0].id))
      .returning();

    expect(deleted[0].deletedAt).toBeTruthy();

    // Should not appear in active query
    const active = await db
      .select()
      .from(schema.projects)
      .where(
        and(
          eq(schema.projects.id, created[0].id),
          isNull(schema.projects.deletedAt)
        )
      )
      .limit(1);

    expect(active).toHaveLength(0);
  });

  it('should handle cross-workspace access correctly', async () => {
    // Create another workspace
    const other = await db
      .insert(schema.workspaces)
      .values({ name: 'Other Workspace' })
      .returning();

    // Create project in test workspace
    const project = await db
      .insert(schema.projects)
      .values({
        workspaceId: testWorkspaceId,
        title: 'Private Project',
        ratio: '16:9',
        duration: 10000,
        fps: 30,
        tags: [],
        scene: {},
      })
      .returning();

    // Try to access from other workspace - should not find it
    const result = await db
      .select()
      .from(schema.projects)
      .where(
        and(
          eq(schema.projects.id, project[0].id),
          eq(schema.projects.workspaceId, other[0].id)
        )
      )
      .limit(1);

    expect(result).toHaveLength(0);
  });

  it('should track version on project updates', async () => {
    const created = await db
      .insert(schema.projects)
      .values({
        workspaceId: testWorkspaceId,
        title: 'Version Test',
        ratio: '16:9',
        duration: 10000,
        fps: 30,
        tags: [],
        scene: {},
        version: 0,
      })
      .returning();

    expect(created[0].version).toBe(0);

    // Update should allow version change (conflict detection would be in app layer)
    const updated = await db
      .update(schema.projects)
      .set({ version: 1, updatedAt: new Date() })
      .where(eq(schema.projects.id, created[0].id))
      .returning();

    expect(updated[0].version).toBe(1);
  });

  it('should handle duplicate project creation', async () => {
    const original = await db
      .insert(schema.projects)
      .values({
        workspaceId: testWorkspaceId,
        title: 'Original',
        ratio: '16:9',
        duration: 10000,
        fps: 30,
        tags: [],
        scene: { data: 'original' },
      })
      .returning();

    // Create duplicate by copying
    const duplicate = await db
      .insert(schema.projects)
      .values({
        workspaceId: testWorkspaceId,
        title: `${original[0].title} (Copy)`,
        ratio: original[0].ratio,
        duration: original[0].duration,
        fps: original[0].fps,
        tags: original[0].tags,
        scene: original[0].scene, // Should be independent copy
      })
      .returning();

    expect(duplicate[0].title).toBe('Original (Copy)');
    expect(duplicate[0].scene).toEqual(original[0].scene);
    expect(duplicate[0].id).not.toBe(original[0].id);

    // Both should exist
    const all = await db
      .select()
      .from(schema.projects)
      .where(
        and(
          eq(schema.projects.workspaceId, testWorkspaceId),
          isNull(schema.projects.deletedAt)
        )
      );

    expect(all).toHaveLength(2);
  });
});
