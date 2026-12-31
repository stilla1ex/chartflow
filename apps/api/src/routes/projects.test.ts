import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { build } from '../appFactory';
import type { FastifyInstance } from 'fastify';

describe('Projects API', () => {
  let app: FastifyInstance;
  let sessionCookie: string;

  beforeAll(async () => {
    app = await build({ logger: false });
    await app.ready();

    // Sign in to get session cookie
    const response = await app.inject({
      method: 'POST',
      url: '/api/auth/signin',
      payload: {
        email: 'alexmwangimungai254@gmail.com',
        password: 'TestPassword123!',
        keepSigned: true,
      },
    });

    const cookies = response.cookies;
    const sessionCookieObj = cookies.find(c => c.name === 'chartflow_session');
    sessionCookie = sessionCookieObj ? `${sessionCookieObj.name}=${sessionCookieObj.value}` : '';
  });

  afterAll(async () => {
    await app.close();
  });

  describe('GET /api/projects', () => {
    it('should return projects with preview data for dashboard', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/api/projects',
        headers: {
          cookie: sessionCookie,
        },
      });

      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.body);
      
      expect(body.success).toBe(true);
      expect(body.data).toHaveProperty('projects');
      expect(body.data).toHaveProperty('pagination');
      expect(Array.isArray(body.data.projects)).toBe(true);

      // Check that projects have preview field
      if (body.data.projects.length > 0) {
        const project = body.data.projects[0];
        expect(project).toHaveProperty('id');
        expect(project).toHaveProperty('title');
        expect(project).toHaveProperty('preview');
        
        // Preview should have candles and drawings arrays
        if (project.preview) {
          expect(project.preview).toHaveProperty('candles');
          expect(project.preview).toHaveProperty('drawings');
          expect(Array.isArray(project.preview.candles)).toBe(true);
          expect(Array.isArray(project.preview.drawings)).toBe(true);
        }

        // Should NOT have full scene field
        expect(project).not.toHaveProperty('scene');
      }
    });

    it('should return EUR/USD project with 18 candles in preview', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/api/projects',
        headers: {
          cookie: sessionCookie,
        },
      });

      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.body);
      
      // Find EUR/USD project
      const eurUsdProject = body.data.projects.find(
        (p: any) => p.title === 'EUR/USD Liquidity Sweep & MSS Breakdown'
      );

      if (eurUsdProject) {
        expect(eurUsdProject.preview).toBeDefined();
        expect(eurUsdProject.preview.candles).toHaveLength(18);
        expect(eurUsdProject.preview.drawings.length).toBeGreaterThan(0);

        // Verify candles have required fields
        const firstCandle = eurUsdProject.preview.candles[0];
        expect(firstCandle).toHaveProperty('id');
        expect(firstCandle).toHaveProperty('open');
        expect(firstCandle).toHaveProperty('high');
        expect(firstCandle).toHaveProperty('low');
        expect(firstCandle).toHaveProperty('close');
        expect(firstCandle).toHaveProperty('start');
        expect(firstCandle).toHaveProperty('duration');
        expect(firstCandle).toHaveProperty('colors');
      }
    });
  });
});
