import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import Fastify, { FastifyInstance } from 'fastify';
import cors from '@fastify/cors';
import { drizzle } from 'drizzle-orm/node-postgres';
import * as schema from '../db/schema';
import { setupAuthRoutes } from './auth';
import { setupHealthRoutes } from './health';
import { getTestDb } from '../../tests/setup';

let app: FastifyInstance;
let db: ReturnType<typeof drizzle>;

describe('Auth Routes', () => {
  beforeAll(async () => {
    // Setup Fastify app with test database
    const pool = await getTestDb();
    db = drizzle(pool, { schema }) as any;
    
    app = Fastify({ logger: false });
    await app.register(cors, { origin: 'http://localhost:3000', credentials: true });
    
    await setupHealthRoutes(app);
    await setupAuthRoutes(app);
  });
  
  afterAll(async () => {
    await app.close();
  });
  
  beforeEach(async () => {
    // Clear all data before each test
    const pool = await getTestDb();
    await pool.query('DELETE FROM sessions');
    await pool.query('DELETE FROM oauth_accounts');
    await pool.query('DELETE FROM workspace_members CASCADE');
    await pool.query('DELETE FROM users');
  });

  describe('POST /api/auth/signup', () => {
    it('should create a new user and workspace', async () => {
      const response = await app.inject({
        method: 'POST',
        url: '/api/auth/signup',
        payload: {
          fullName: 'John Doe',
          email: 'john@example.com',
          password: 'Password123!',
          workspace: 'John Trading',
          terms: true,
        },
      });
      
      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.body);
      expect(body.success).toBe(true);
      expect(body.data.user.email).toBe('john@example.com');
      expect(body.data.workspace.name).toBe('John Trading');
    });
    
    it('should reject duplicate email', async () => {
      // First signup
      await app.inject({
        method: 'POST',
        url: '/api/auth/signup',
        payload: {
          fullName: 'John Doe',
          email: 'john@example.com',
          password: 'Password123!',
          workspace: 'John Trading',
          terms: true,
        },
      });
      
      // Duplicate signup
      const response = await app.inject({
        method: 'POST',
        url: '/api/auth/signup',
        payload: {
          fullName: 'Jane Doe',
          email: 'john@example.com',
          password: 'Password456!',
          workspace: 'Jane Trading',
          terms: true,
        },
      });
      
      expect(response.statusCode).toBe(409);
    });

    it('should reject weak password', async () => {
      const response = await app.inject({
        method: 'POST',
        url: '/api/auth/signup',
        payload: {
          fullName: 'John Doe',
          email: 'john@example.com',
          password: 'weak',
          workspace: 'John Trading',
          terms: true,
        },
      });
      
      expect(response.statusCode).toBe(400);
    });
  });

  describe('POST /api/auth/signin', () => {
    it('should signin existing user', async () => {
      // Create user first
      await app.inject({
        method: 'POST',
        url: '/api/auth/signup',
        payload: {
          fullName: 'John Doe',
          email: 'john@example.com',
          password: 'Password123!',
          workspace: 'John Trading',
          terms: true,
        },
      });

      // Signin
      const response = await app.inject({
        method: 'POST',
        url: '/api/auth/signin',
        payload: {
          email: 'john@example.com',
          password: 'Password123!',
        },
      });

      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.body);
      expect(body.success).toBe(true);
      expect(body.data.user.email).toBe('john@example.com');
    });

    it('should reject invalid credentials', async () => {
      const response = await app.inject({
        method: 'POST',
        url: '/api/auth/signin',
        payload: {
          email: 'nonexistent@example.com',
          password: 'Password123!',
        },
      });

      expect(response.statusCode).toBe(401);
    });
  });

  describe('GET /api/auth/health', () => {
    it('should return health status', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/api/health',
      });

      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.body);
      expect(body.status).toBe('ok');
    });
  });
});
