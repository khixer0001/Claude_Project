import { db } from '../db/index.js';

export async function itemRoutes(fastify, options) {
  // Get all items with pagination and filters
  fastify.get('/', async (request, reply) => {
    const { category, minPrice, maxPrice, page = 1, limit = 20 } = request.query;
    const offset = (page - 1) * limit;

    let query = 'SELECT * FROM items WHERE 1=1';
    const params = [];
    let paramCount = 1;

    if (category) {
      query += ` AND category = $${paramCount++}`;
      params.push(category);
    }

    if (minPrice) {
      query += ` AND price >= $${paramCount++}`;
      params.push(minPrice);
    }

    if (maxPrice) {
      query += ` AND price <= $${paramCount++}`;
      params.push(maxPrice);
    }

    query += ` ORDER BY created_at DESC LIMIT $${paramCount++} OFFSET $${paramCount++}`;
    params.push(limit, offset);

    const result = await db.query(query, params);

    // Get total count
    const countResult = await db.query('SELECT COUNT(*) FROM items WHERE 1=1');

    return {
      items: result.rows,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: parseInt(countResult.rows[0].count)
      }
    };
  });

  // Get single item
  fastify.get('/:id', async (request, reply) => {
    const { id } = request.params;
    const result = await db.query('SELECT * FROM items WHERE id = $1', [id]);

    if (result.rows.length === 0) {
      reply.code(404);
      return { error: 'Item not found' };
    }

    return result.rows[0];
  });

  // Create item
  fastify.post('/', async (request, reply) => {
    const { name, description, price, category, image_url, stock } = request.body;

    const result = await db.query(
      `INSERT INTO items (name, description, price, category, image_url, stock)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [name, description, price, category, image_url, stock]
    );

    reply.code(201);
    return result.rows[0];
  });

  // Update item
  fastify.put('/:id', async (request, reply) => {
    const { id } = request.params;
    const { name, description, price, category, image_url, stock } = request.body;

    const result = await db.query(
      `UPDATE items
       SET name = COALESCE($1, name),
           description = COALESCE($2, description),
           price = COALESCE($3, price),
           category = COALESCE($4, category),
           image_url = COALESCE($5, image_url),
           stock = COALESCE($6, stock),
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $7
       RETURNING *`,
      [name, description, price, category, image_url, stock, id]
    );

    if (result.rows.length === 0) {
      reply.code(404);
      return { error: 'Item not found' };
    }

    return result.rows[0];
  });

  // Delete item
  fastify.delete('/:id', async (request, reply) => {
    const { id } = request.params;
    const result = await db.query('DELETE FROM items WHERE id = $1 RETURNING *', [id]);

    if (result.rows.length === 0) {
      reply.code(404);
      return { error: 'Item not found' };
    }

    return { message: 'Item deleted successfully' };
  });

  // Search items
  fastify.get('/search/:query', async (request, reply) => {
    const { query } = request.params;
    const result = await db.query(
      `SELECT * FROM items
       WHERE name ILIKE $1 OR description ILIKE $1
       ORDER BY created_at DESC
       LIMIT 50`,
      [`%${query}%`]
    );

    return { items: result.rows };
  });
}
