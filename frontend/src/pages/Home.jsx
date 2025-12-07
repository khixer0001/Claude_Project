import { Link } from 'react-router-dom';
import './Home.css';

function Home() {
  return (
    <div className="home">
      <div className="hero">
        <div className="container">
          <h1>Welcome to Our Ecommerce Platform</h1>
          <p>Discover amazing products at great prices</p>
          <Link to="/items" className="btn-primary">
            Shop Now
          </Link>
        </div>
      </div>

      <div className="features container">
        <div className="feature card">
          <h3>Wide Selection</h3>
          <p>Browse through thousands of products</p>
        </div>
        <div className="feature card">
          <h3>Secure Shopping</h3>
          <p>Shop with confidence and security</p>
        </div>
        <div className="feature card">
          <h3>Fast Delivery</h3>
          <p>Get your orders delivered quickly</p>
        </div>
        <div className="feature card">
          <h3>24/7 Support</h3>
          <p>Chat with our support team anytime</p>
        </div>
      </div>
    </div>
  );
}

export default Home;
