import { db } from '../db/index.js';

export async function chatRoutes(fastify, options) {
  // Get user conversations
  fastify.get('/conversations/:userId', async (request, reply) => {
    const { userId } = request.params;
    const result = await db.query(
      `SELECT c.*,
        (SELECT content FROM messages WHERE conversation_id = c.id ORDER BY created_at DESC LIMIT 1) as last_message,
        (SELECT created_at FROM messages WHERE conversation_id = c.id ORDER BY created_at DESC LIMIT 1) as last_message_time,
        (SELECT COUNT(*) FROM messages WHERE conversation_id = c.id AND is_read = false AND sender_id != $1) as unread_count
       FROM conversations c
       WHERE c.user_id = $1
       ORDER BY c.updated_at DESC`,
      [userId]
    );

    return { conversations: result.rows };
  });

  // Get conversation messages
  fastify.get('/conversations/:conversationId/messages', async (request, reply) => {
    const { conversationId } = request.params;
    const { limit = 50, offset = 0 } = request.query;

    const result = await db.query(
      `SELECT * FROM messages
       WHERE conversation_id = $1
       ORDER BY created_at DESC
       LIMIT $2 OFFSET $3`,
      [conversationId, limit, offset]
    );

    return { messages: result.rows.reverse() };
  });

  // Create conversation
  fastify.post('/conversations', async (request, reply) => {
    const { userId } = request.body;

    const result = await db.query(
      'INSERT INTO conversations (user_id) VALUES ($1) RETURNING *',
      [userId]
    );

    reply.code(201);
    return result.rows[0];
  });

  // Send message
  fastify.post('/messages', async (request, reply) => {
    const { conversationId, senderId, senderType, content } = request.body;

    const result = await db.query(
      `INSERT INTO messages (conversation_id, sender_id, sender_type, content)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [conversationId, senderId, senderType, content]
    );

    // Update conversation timestamp
    await db.query(
      'UPDATE conversations SET updated_at = CURRENT_TIMESTAMP WHERE id = $1',
      [conversationId]
    );

    reply.code(201);
    return result.rows[0];
  });

  // Mark messages as read
  fastify.put('/conversations/:conversationId/read', async (request, reply) => {
    const { conversationId } = request.params;
    const { userId } = request.body;

    await db.query(
      `UPDATE messages
       SET is_read = true
       WHERE conversation_id = $1 AND sender_id != $2`,
      [conversationId, userId]
    );

    return { message: 'Messages marked as read' };
  });

  // Close conversation
  fastify.put('/conversations/:conversationId/close', async (request, reply) => {
    const { conversationId } = request.params;

    const result = await db.query(
      'UPDATE conversations SET status = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2 RETURNING *',
      ['closed', conversationId]
    );

    if (result.rows.length === 0) {
      reply.code(404);
      return { error: 'Conversation not found' };
    }

    return result.rows[0];
  });
}
