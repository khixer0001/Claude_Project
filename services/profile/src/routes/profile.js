import { db } from '../db/index.js';

export async function profileRoutes(fastify, options) {
  // Get user profile
  fastify.get('/:userId', async (request, reply) => {
    const { userId } = request.params;
    const result = await db.query('SELECT * FROM profiles WHERE user_id = $1', [userId]);

    if (result.rows.length === 0) {
      reply.code(404);
      return { error: 'Profile not found' };
    }

    return result.rows[0];
  });

  // Create or update profile
  fastify.post('/:userId', async (request, reply) => {
    const { userId } = request.params;
    const { first_name, last_name, email, phone, avatar_url } = request.body;

    const result = await db.query(
      `INSERT INTO profiles (user_id, first_name, last_name, email, phone, avatar_url)
       VALUES ($1, $2, $3, $4, $5, $6)
       ON CONFLICT (user_id)
       DO UPDATE SET
         first_name = COALESCE($2, profiles.first_name),
         last_name = COALESCE($3, profiles.last_name),
         email = COALESCE($4, profiles.email),
         phone = COALESCE($5, profiles.phone),
         avatar_url = COALESCE($6, profiles.avatar_url),
         updated_at = CURRENT_TIMESTAMP
       RETURNING *`,
      [userId, first_name, last_name, email, phone, avatar_url]
    );

    return result.rows[0];
  });

  // Get user addresses
  fastify.get('/:userId/addresses', async (request, reply) => {
    const { userId } = request.params;
    const result = await db.query(
      'SELECT * FROM addresses WHERE user_id = $1 ORDER BY is_default DESC, created_at DESC',
      [userId]
    );

    return { addresses: result.rows };
  });

  // Add address
  fastify.post('/:userId/addresses', async (request, reply) => {
    const { userId } = request.params;
    const { address_type, street_address, city, state, postal_code, country, is_default } = request.body;

    // If setting as default, unset other defaults
    if (is_default) {
      await db.query(
        'UPDATE addresses SET is_default = false WHERE user_id = $1',
        [userId]
      );
    }

    const result = await db.query(
      `INSERT INTO addresses (user_id, address_type, street_address, city, state, postal_code, country, is_default)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING *`,
      [userId, address_type, street_address, city, state, postal_code, country, is_default]
    );

    reply.code(201);
    return result.rows[0];
  });

  // Update address
  fastify.put('/:userId/addresses/:addressId', async (request, reply) => {
    const { userId, addressId } = request.params;
    const { address_type, street_address, city, state, postal_code, country, is_default } = request.body;

    // If setting as default, unset other defaults
    if (is_default) {
      await db.query(
        'UPDATE addresses SET is_default = false WHERE user_id = $1',
        [userId]
      );
    }

    const result = await db.query(
      `UPDATE addresses
       SET address_type = COALESCE($1, address_type),
           street_address = COALESCE($2, street_address),
           city = COALESCE($3, city),
           state = COALESCE($4, state),
           postal_code = COALESCE($5, postal_code),
           country = COALESCE($6, country),
           is_default = COALESCE($7, is_default),
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $8 AND user_id = $9
       RETURNING *`,
      [address_type, street_address, city, state, postal_code, country, is_default, addressId, userId]
    );

    if (result.rows.length === 0) {
      reply.code(404);
      return { error: 'Address not found' };
    }

    return result.rows[0];
  });

  // Delete address
  fastify.delete('/:userId/addresses/:addressId', async (request, reply) => {
    const { userId, addressId } = request.params;

    const result = await db.query(
      'DELETE FROM addresses WHERE id = $1 AND user_id = $2 RETURNING *',
      [addressId, userId]
    );

    if (result.rows.length === 0) {
      reply.code(404);
      return { error: 'Address not found' };
    }

    return { message: 'Address deleted successfully' };
  });

  // Get user orders
  fastify.get('/:userId/orders', async (request, reply) => {
    const { userId } = request.params;
    const result = await db.query(
      `SELECT o.*, a.street_address, a.city, a.state, a.postal_code, a.country
       FROM orders o
       LEFT JOIN addresses a ON o.shipping_address_id = a.id
       WHERE o.user_id = $1
       ORDER BY o.created_at DESC`,
      [userId]
    );

    return { orders: result.rows };
  });
}
