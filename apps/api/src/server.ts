import { fileURLToPath } from 'url';
import { dirname, resolve } from 'path';

// Load .env from project root
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const envPath = resolve(__dirname, '../../../.env.local');

try {
  const { config: loadEnv } = await import('dotenv');
  loadEnv({ path: envPath });
} catch (e) {
  // dotenv might not be installed yet
}

import Fastify from 'fastify';
import cors from '@fastify/cors';
import cookie from '@fastify/cookie';
import { config } from './config';
import { initDb, closeDb } from './db/client';
import { setupAuthRoutes } from './routes/auth';
import { setupHealthRoutes } from './routes/health';
import { setupProjectRoutes } from './routes/projects';
import { setupTemplateRoutes } from './routes/templates';
import { setupPatternRoutes } from './routes/patterns';
import { setupSettingsRoutes } from './routes/settings';
import { logger } from './utils/logger';

async function main() {
  logger.info(`Starting ChartFlow API (${config.NODE_ENV})`);
  
  // Initialize database
  try {
    await initDb();
  } catch (error) {
    logger.error('Failed to initialize database', error);
    process.exit(1);
  }
  
  // Create Fastify instance
  const app = Fastify({
    logger: false, // We use custom logging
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
  
  // Start server
  try {
    await app.listen({ port: config.PORT, host: '0.0.0.0' });
    logger.success(`API listening on http://localhost:${config.PORT}`);
    logger.info(`CORS origin: ${config.CORS_ORIGIN}`);
    logger.info(`Environment: ${config.NODE_ENV}`);
  } catch (err) {
    logger.error('Failed to start server', err);
    await closeDb();
    process.exit(1);
  }
  
  // Graceful shutdown
  const signals = ['SIGTERM', 'SIGINT'];
  for (const signal of signals) {
    process.on(signal, async () => {
      logger.info(`Received ${signal}, shutting down...`);
      await app.close();
      await closeDb();
      process.exit(0);
    });
  }
}

main().catch((error) => {
  logger.error('Fatal error', error);
  process.exit(1);
});
