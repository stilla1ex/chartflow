import { FastifyInstance } from 'fastify';
import { getDb } from '../db/client';

export async function setupHealthRoutes(app: FastifyInstance) {
  app.get('/api/health', async (request, reply) => {
    try {
      const db = getDb();
      // Use a simple query to test database connection
      await db.query.users.findFirst() as any;
      
      return reply.send({
        status: 'ok',
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      return reply.status(503).send({
        status: 'error',
        message: 'Database unavailable',
        timestamp: new Date().toISOString(),
      });
    }
  });
}
