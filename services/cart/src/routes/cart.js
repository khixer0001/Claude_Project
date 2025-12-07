import { db } from '../db/index.js';

export async function cartRoutes(fastify, options) {
  // Get user's cart
  fastify.get('/:userId', async (request, reply) => {
    const { userId } = request.params;

    // Get or create cart
    let cartResult = await db.query('SELECT * FROM carts WHERE user_id = $1', [userId]);

    if (cartResult.rows.length === 0) {
      cartResult = await db.query(
        'INSERT INTO carts (user_id) VALUES ($1) RETURNING *',
        [userId]
      );
    }

    const cart = cartResult.rows[0];

    // Get cart items
    const itemsResult = await db.query(
      `SELECT ci.*, ci.price * ci.quantity as subtotal
       FROM cart_items ci
       WHERE ci.cart_id = $1`,
      [cart.id]
    );

    const total = itemsResult.rows.reduce((sum, item) => sum + parseFloat(item.subtotal), 0);

    return {
      cart: {
        id: cart.id,
        userId: cart.user_id,
        items: itemsResult.rows,
        total: total.toFixed(2),
        itemCount: itemsResult.rows.length
      }
    };
  });

  // Add item to cart
  fastify.post('/:userId/items', async (request, reply) => {
    const { userId } = request.params;
    const { itemId, quantity, price } = request.body;

    // Get or create cart
    let cartResult = await db.query('SELECT * FROM carts WHERE user_id = $1', [userId]);

    if (cartResult.rows.length === 0) {
      cartResult = await db.query(
        'INSERT INTO carts (user_id) VALUES ($1) RETURNING *',
        [userId]
      );
    }

    const cart = cartResult.rows[0];

    // Add or update cart item
    const result = await db.query(
      `INSERT INTO cart_items (cart_id, item_id, quantity, price)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (cart_id, item_id)
       DO UPDATE SET quantity = cart_items.quantity + $3, updated_at = CURRENT_TIMESTAMP
       RETURNING *`,
      [cart.id, itemId, quantity, price]
    );

    return result.rows[0];
  });

  // Update cart item quantity
  fastify.put('/:userId/items/:itemId', async (request, reply) => {
    const { userId, itemId } = request.params;
    const { quantity } = request.body;

    const cartResult = await db.query('SELECT * FROM carts WHERE user_id = $1', [userId]);

    if (cartResult.rows.length === 0) {
      reply.code(404);
      return { error: 'Cart not found' };
    }

    const result = await db.query(
      `UPDATE cart_items
       SET quantity = $1, updated_at = CURRENT_TIMESTAMP
       WHERE cart_id = $2 AND item_id = $3
       RETURNING *`,
      [quantity, cartResult.rows[0].id, itemId]
    );

    if (result.rows.length === 0) {
      reply.code(404);
      return { error: 'Item not found in cart' };
    }

    return result.rows[0];
  });

  // Remove item from cart
  fastify.delete('/:userId/items/:itemId', async (request, reply) => {
    const { userId, itemId } = request.params;

    const cartResult = await db.query('SELECT * FROM carts WHERE user_id = $1', [userId]);

    if (cartResult.rows.length === 0) {
      reply.code(404);
      return { error: 'Cart not found' };
    }

    const result = await db.query(
      'DELETE FROM cart_items WHERE cart_id = $1 AND item_id = $2 RETURNING *',
      [cartResult.rows[0].id, itemId]
    );

    if (result.rows.length === 0) {
      reply.code(404);
      return { error: 'Item not found in cart' };
    }

    return { message: 'Item removed from cart' };
  });

  // Clear cart
  fastify.delete('/:userId', async (request, reply) => {
    const { userId } = request.params;

    const cartResult = await db.query('SELECT * FROM carts WHERE user_id = $1', [userId]);

    if (cartResult.rows.length === 0) {
      reply.code(404);
      return { error: 'Cart not found' };
    }

    await db.query('DELETE FROM cart_items WHERE cart_id = $1', [cartResult.rows[0].id]);

    return { message: 'Cart cleared' };
  });
}
