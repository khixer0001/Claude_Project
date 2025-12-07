import bcrypt from 'bcrypt';
import { db } from '../db/index.js';

export async function authRoutes(fastify, options) {
  // Register
  fastify.post('/register', async (request, reply) => {
    const { email, password } = request.body;

    if (!email || !password) {
      reply.code(400);
      return { error: 'Email and password are required' };
    }

    // Check if user exists
    const existing = await db.query('SELECT * FROM users WHERE email = $1', [email]);

    if (existing.rows.length > 0) {
      reply.code(409);
      return { error: 'User already exists' };
    }

    // Hash password
    const passwordHash = await bcrypt.hash(password, 10);

    // Create user
    const result = await db.query(
      'INSERT INTO users (email, password_hash) VALUES ($1, $2) RETURNING id, email, role, created_at',
      [email, passwordHash]
    );

    const user = result.rows[0];

    // Generate JWT token
    const token = fastify.jwt.sign({
      id: user.id,
      email: user.email,
      role: user.role
    });

    reply.code(201);
    return {
      user: {
        id: user.id,
        email: user.email,
        role: user.role
      },
      token
    };
  });

  // Login
  fastify.post('/login', async (request, reply) => {
    const { email, password } = request.body;

    if (!email || !password) {
      reply.code(400);
      return { error: 'Email and password are required' };
    }

    // Find user
    const result = await db.query('SELECT * FROM users WHERE email = $1', [email]);

    if (result.rows.length === 0) {
      reply.code(401);
      return { error: 'Invalid credentials' };
    }

    const user = result.rows[0];

    // Check if user is active
    if (!user.is_active) {
      reply.code(403);
      return { error: 'Account is disabled' };
    }

    // Verify password
    const isValid = await bcrypt.compare(password, user.password_hash);

    if (!isValid) {
      reply.code(401);
      return { error: 'Invalid credentials' };
    }

    // Generate JWT token
    const token = fastify.jwt.sign({
      id: user.id,
      email: user.email,
      role: user.role
    });

    return {
      user: {
        id: user.id,
        email: user.email,
        role: user.role
      },
      token
    };
  });

  // Verify token
  fastify.get('/verify', {
    onRequest: [fastify.authenticate]
  }, async (request, reply) => {
    return {
      valid: true,
      user: request.user
    };
  });

  // Get current user
  fastify.get('/me', {
    onRequest: [fastify.authenticate]
  }, async (request, reply) => {
    const result = await db.query(
      'SELECT id, email, role, created_at FROM users WHERE id = $1',
      [request.user.id]
    );

    if (result.rows.length === 0) {
      reply.code(404);
      return { error: 'User not found' };
    }

    return { user: result.rows[0] };
  });

  // Change password
  fastify.post('/change-password', {
    onRequest: [fastify.authenticate]
  }, async (request, reply) => {
    const { oldPassword, newPassword } = request.body;

    if (!oldPassword || !newPassword) {
      reply.code(400);
      return { error: 'Old and new passwords are required' };
    }

    // Get user
    const userResult = await db.query('SELECT * FROM users WHERE id = $1', [request.user.id]);
    const user = userResult.rows[0];

    // Verify old password
    const isValid = await bcrypt.compare(oldPassword, user.password_hash);

    if (!isValid) {
      reply.code(401);
      return { error: 'Invalid old password' };
    }

    // Hash new password
    const newPasswordHash = await bcrypt.hash(newPassword, 10);

    // Update password
    await db.query(
      'UPDATE users SET password_hash = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2',
      [newPasswordHash, request.user.id]
    );

    return { message: 'Password changed successfully' };
  });

  // Logout (optional - mainly for cleanup if using refresh tokens)
  fastify.post('/logout', {
    onRequest: [fastify.authenticate]
  }, async (request, reply) => {
    // Could delete refresh tokens here if implemented
    return { message: 'Logged out successfully' };
  });
}
