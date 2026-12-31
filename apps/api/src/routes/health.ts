import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { getDbFromRequest } from '../db/client';

export async function setupHealthRoutes(app: FastifyInstance) {
  app.get('/api/health', async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const db = getDbFromRequest(request);
      // Use a simple query to test database connection
      await db.query.users.findFirst();
      
      return reply.send({
        status: 'ok',
        timestamp: new Date().toISOString(),
      });
    } catch {
      return reply.status(503).send({
        status: 'error',
        message: 'Database unavailable',
        timestamp: new Date().toISOString(),
      });
    }
  });
}
