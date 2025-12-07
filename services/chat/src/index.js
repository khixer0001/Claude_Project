import Fastify from 'fastify';
import cors from '@fastify/cors';
import helmet from '@fastify/helmet';
import websocket from '@fastify/websocket';
import dotenv from 'dotenv';
import { chatRoutes } from './routes/chat.js';
import { websocketHandler } from './routes/websocket.js';
import { db } from './db/index.js';

dotenv.config();

const fastify = Fastify({
  logger: true
});

await fastify.register(cors, {
  origin: true
});

await fastify.register(helmet, {
  contentSecurityPolicy: false
});

await fastify.register(websocket);

// Health check
fastify.get('/health', async (request, reply) => {
  return { status: 'ok', service: 'chat' };
});

// Register routes
await fastify.register(chatRoutes, { prefix: '/api/chat' });
await fastify.register(websocketHandler);

// Initialize database
await db.initialize();

const start = async () => {
  try {
    const port = process.env.PORT || 3005;
    await fastify.listen({ port, host: '0.0.0.0' });
    console.log(`Chat service listening on port ${port}`);
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
};

start();
