import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { itemsAPI } from '../utils/api';
import { useCart } from '../contexts/CartContext';
import { useAuth } from '../contexts/AuthContext';
import './ItemDetail.css';

function ItemDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [item, setItem] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { addToCart } = useCart();
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    fetchItem();
  }, [id]);

  const fetchItem = async () => {
    try {
      setLoading(true);
      const response = await itemsAPI.getById(id);
      setItem(response.data);
    } catch (err) {
      setError('Failed to load item');
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = async () => {
    if (!isAuthenticated) {
      alert('Please login to add items to cart');
      navigate('/login');
      return;
    }

    try {
      await addToCart(item, quantity);
      alert('Item added to cart!');
      navigate('/cart');
    } catch (err) {
      alert('Failed to add item to cart');
    }
  };

  if (loading) return <div className="container">Loading...</div>;
  if (error) return <div className="container">{error}</div>;
  if (!item) return <div className="container">Item not found</div>;

  return (
    <div className="item-detail container">
      <div className="item-detail-content card">
        <div className="item-detail-image">
          {item.image_url ? (
            <img src={item.image_url} alt={item.name} />
          ) : (
            <div className="no-image">No Image</div>
          )}
        </div>

        <div className="item-detail-info">
          <h1>{item.name}</h1>
          <p className="category">{item.category}</p>
          <p className="price">${parseFloat(item.price).toFixed(2)}</p>
          <p className="description">{item.description}</p>
          <p className="stock">
            {item.stock > 0 ? `${item.stock} in stock` : 'Out of stock'}
          </p>

          {item.stock > 0 && (
            <div className="quantity-selector">
              <label>Quantity:</label>
              <input
                type="number"
                min="1"
                max={item.stock}
                value={quantity}
                onChange={(e) => setQuantity(parseInt(e.target.value))}
              />
            </div>
          )}

          <div className="item-detail-actions">
            <button
              onClick={handleAddToCart}
              className="btn-primary"
              disabled={item.stock === 0}
            >
              {item.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
            </button>
            <button onClick={() => navigate('/items')} className="btn-secondary">
              Back to Shop
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ItemDetail;
