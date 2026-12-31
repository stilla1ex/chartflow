import Fastify, { FastifyInstance, FastifyRequest } from 'fastify';
import cors from '@fastify/cors';
import cookie from '@fastify/cookie';
import { Pool } from 'pg';
import { drizzle } from 'drizzle-orm/node-postgres';
import * as schema from './db/schema';
import { setupAuthRoutes } from './routes/auth';
import { setupHealthRoutes } from './routes/health';
import { setupProjectRoutes } from './routes/projects';
import { setupTemplateRoutes } from './routes/templates';
import { setupPatternRoutes } from './routes/patterns';
import { setupSettingsRoutes } from './routes/settings';
import { logger } from './utils/logger';
import { config } from './config';
import { getDb } from './db/client';

/**
 * Create a Fastify app with all routes configured.
 * This factory is used by both server.ts and tests.
 * 
 * @param pool - Database pool to use. If not provided, uses the app's global db.
 * @returns Configured Fastify instance
 */
export async function createApp(pool?: Pool): Promise<FastifyInstance> {
  // Create Fastify instance
  const app = Fastify({
    logger: false, // We use custom logging
  });

  // If a pool is provided (for tests), inject it into the route handlers
  if (pool) {
    const testDb = drizzle(pool, { schema }) as any;
    app.decorate('db', testDb);
    app.decorate('pool', pool);
  }

  // Add a hook that provides db to all requests
  app.decorateRequest('db', null);
  app.addHook('onRequest', async (request: FastifyRequest) => {
    if (app.db) {
      (request as any).db = app.db;
    } else {
      (request as any).db = getDb();
    }
  });

  // Register CORS
  await app.register(cors, {
    origin: config.CORS_ORIGIN,
    credentials: true,
  });

  // Register cookie plugin
  await app.register(cookie);

  // Setup routes
  await setupHealthRoutes(app);
  await setupAuthRoutes(app);
  await setupProjectRoutes(app);
  await setupTemplateRoutes(app);
  await setupPatternRoutes(app);
  await setupSettingsRoutes(app);

  // Error handler with proper status codes
  app.setErrorHandler((error: any, request, reply) => {
    // Handle Fastify's UnsupportedMediaTypeError for missing Content-Type on POST/PUT/PATCH
    if (error.code === 'FST_ERR_CTP_INVALID_MEDIA_TYPE') {
      logger.warn(`[${request.id}] Invalid or missing Content-Type: ${request.method} ${request.url}`);
      return reply.status(415).send({
        error: 'Unsupported Media Type',
        message: 'Request must include valid Content-Type header or use application/json',
        code: 'FST_ERR_CTP_INVALID_MEDIA_TYPE',
      });
    }

    // Handle other Fastify errors with proper status codes
    if (error.statusCode && error.statusCode >= 400 && error.statusCode < 500) {
      logger.warn(`[${request.id}] Client error: ${error.statusCode} ${error.message}`);
      return reply.status(error.statusCode).send({
        error: error.code || 'Client Error',
        message: error.message,
      });
    }

    // Log server errors
    logger.error(`[${request.id}] Server error`, error, {
      path: request.url,
      method: request.method,
    });

    return reply.status(500).send({
      error: 'Internal Server Error',
      message: 'Internal server error',
    });
  });

  // 404 handler
  app.setNotFoundHandler((request, reply) => {
    return reply.status(404).send({
      error: 'NOT_FOUND',
      message: 'Route not found',
    });
  });

  return app;
}
