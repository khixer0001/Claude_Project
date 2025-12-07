import { useCart } from '../contexts/CartContext';
import { useNavigate } from 'react-router-dom';
import './Cart.css';

function Cart() {
  const { cart, loading, updateQuantity, removeFromCart, clearCart } = useCart();
  const navigate = useNavigate();

  const handleUpdateQuantity = async (itemId, newQuantity) => {
    if (newQuantity < 1) return;
    try {
      await updateQuantity(itemId, newQuantity);
    } catch (err) {
      alert('Failed to update quantity');
    }
  };

  const handleRemove = async (itemId) => {
    if (confirm('Remove this item from cart?')) {
      try {
        await removeFromCart(itemId);
      } catch (err) {
        alert('Failed to remove item');
      }
    }
  };

  const handleClearCart = async () => {
    if (confirm('Clear entire cart?')) {
      try {
        await clearCart();
      } catch (err) {
        alert('Failed to clear cart');
      }
    }
  };

  if (loading) return <div className="container">Loading...</div>;

  return (
    <div className="cart-page container">
      <h1>Shopping Cart</h1>

      {!cart || cart.items.length === 0 ? (
        <div className="empty-cart card">
          <p>Your cart is empty</p>
          <button onClick={() => navigate('/items')} className="btn-primary">
            Continue Shopping
          </button>
        </div>
      ) : (
        <>
          <div className="cart-items">
            {cart.items.map((item) => (
              <div key={item.id} className="cart-item card">
                <div className="cart-item-info">
                  <h3>Item #{item.item_id}</h3>
                  <p className="price">${parseFloat(item.price).toFixed(2)} each</p>
                </div>

                <div className="cart-item-quantity">
                  <button
                    onClick={() => handleUpdateQuantity(item.item_id, item.quantity - 1)}
                    disabled={item.quantity <= 1}
                  >
                    -
                  </button>
                  <span>{item.quantity}</span>
                  <button
                    onClick={() => handleUpdateQuantity(item.item_id, item.quantity + 1)}
                  >
                    +
                  </button>
                </div>

                <div className="cart-item-subtotal">
                  <p>${parseFloat(item.subtotal).toFixed(2)}</p>
                </div>

                <button
                  onClick={() => handleRemove(item.item_id)}
                  className="btn-danger"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>

          <div className="cart-summary card">
            <h2>Order Summary</h2>
            <div className="summary-row">
              <span>Items:</span>
              <span>{cart.itemCount}</span>
            </div>
            <div className="summary-row total">
              <span>Total:</span>
              <span>${parseFloat(cart.total).toFixed(2)}</span>
            </div>

            <div className="cart-actions">
              <button onClick={handleClearCart} className="btn-secondary">
                Clear Cart
              </button>
              <button className="btn-primary">
                Proceed to Checkout
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export default Cart;
