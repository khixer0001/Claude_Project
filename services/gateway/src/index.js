import Fastify from 'fastify';
import cors from '@fastify/cors';
import helmet from '@fastify/helmet';
import proxy from '@fastify/http-proxy';
import dotenv from 'dotenv';

dotenv.config();

const fastify = Fastify({
  logger: true
});

await fastify.register(cors, {
  origin: true,
  credentials: true
});

await fastify.register(helmet, {
  contentSecurityPolicy: false
});

// Health check
fastify.get('/health', async (request, reply) => {
  return { status: 'ok', service: 'gateway' };
});

// Service health checks
fastify.get('/services/health', async (request, reply) => {
  const services = {
    auth: process.env.AUTH_SERVICE_URL,
    items: process.env.ITEMS_SERVICE_URL,
    cart: process.env.CART_SERVICE_URL,
    profile: process.env.PROFILE_SERVICE_URL,
    chat: process.env.CHAT_SERVICE_URL
  };

  const healthChecks = {};

  for (const [name, url] of Object.entries(services)) {
    try {
      const response = await fetch(`${url}/health`);
      const data = await response.json();
      healthChecks[name] = { status: 'ok', ...data };
    } catch (err) {
      healthChecks[name] = { status: 'error', error: err.message };
    }
  }

  return { services: healthChecks };
});

// Proxy routes to services
await fastify.register(proxy, {
  upstream: process.env.AUTH_SERVICE_URL,
  prefix: '/api/auth',
  rewritePrefix: '/api/auth',
  http2: false
});

await fastify.register(proxy, {
  upstream: process.env.ITEMS_SERVICE_URL,
  prefix: '/api/items',
  rewritePrefix: '/api/items',
  http2: false
});

await fastify.register(proxy, {
  upstream: process.env.CART_SERVICE_URL,
  prefix: '/api/cart',
  rewritePrefix: '/api/cart',
  http2: false
});

await fastify.register(proxy, {
  upstream: process.env.PROFILE_SERVICE_URL,
  prefix: '/api/profile',
  rewritePrefix: '/api/profile',
  http2: false
});

await fastify.register(proxy, {
  upstream: process.env.CHAT_SERVICE_URL,
  prefix: '/api/chat',
  rewritePrefix: '/api/chat',
  http2: false
});

// WebSocket proxy for chat
await fastify.register(proxy, {
  upstream: process.env.CHAT_SERVICE_URL,
  prefix: '/ws',
  rewritePrefix: '/ws',
  websocket: true
});

const start = async () => {
  try {
    const port = process.env.PORT || 3000;
    await fastify.listen({ port, host: '0.0.0.0' });
    console.log(`API Gateway listening on port ${port}`);
    console.log('Proxying to services:');
    console.log('  - Auth:', process.env.AUTH_SERVICE_URL);
    console.log('  - Items:', process.env.ITEMS_SERVICE_URL);
    console.log('  - Cart:', process.env.CART_SERVICE_URL);
    console.log('  - Profile:', process.env.PROFILE_SERVICE_URL);
    console.log('  - Chat:', process.env.CHAT_SERVICE_URL);
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
};

start();
