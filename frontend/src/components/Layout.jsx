import { Outlet, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useCart } from '../contexts/CartContext';
import './Layout.css';

function Layout() {
  const { user, logout, isAuthenticated } = useAuth();
  const { cart } = useCart();

  return (
    <div className="layout">
      <header className="header">
        <div className="container">
          <nav className="nav">
            <Link to="/" className="logo">
              <h1>Ecommerce</h1>
            </Link>

            <div className="nav-links">
              <Link to="/items">Shop</Link>

              {isAuthenticated ? (
                <>
                  <Link to="/cart">
                    Cart {cart && cart.itemCount > 0 && (
                      <span className="badge">{cart.itemCount}</span>
                    )}
                  </Link>
                  <Link to="/profile">Profile</Link>
                  <Link to="/chat">Chat</Link>
                  <button onClick={logout} className="btn-secondary">
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <Link to="/login">Login</Link>
                  <Link to="/register">Register</Link>
                </>
              )}
            </div>
          </nav>
        </div>
      </header>

      <main className="main">
        <Outlet />
      </main>

      <footer className="footer">
        <div className="container">
          <p>&copy; 2024 Ecommerce Platform. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}

export default Layout;
