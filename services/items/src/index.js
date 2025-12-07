import Fastify from 'fastify';
import cors from '@fastify/cors';
import helmet from '@fastify/helmet';
import dotenv from 'dotenv';
import { itemRoutes } from './routes/items.js';
import { db } from './db/index.js';

dotenv.config();

const fastify = Fastify({
  logger: true
});

await fastify.register(cors, {
  origin: true
});

await fastify.register(helmet);

// Health check
fastify.get('/health', async (request, reply) => {
  return { status: 'ok', service: 'items' };
});

// Register routes
await fastify.register(itemRoutes, { prefix: '/api/items' });

// Initialize database
await db.initialize();

const start = async () => {
  try {
    const port = process.env.PORT || 3002;
    await fastify.listen({ port, host: '0.0.0.0' });
    console.log(`Items service listening on port ${port}`);
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
};

start();
