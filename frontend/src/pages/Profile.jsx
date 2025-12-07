import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { profileAPI } from '../utils/api';
import './Profile.css';

function Profile() {
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [addresses, setAddresses] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    email: '',
    phone: ''
  });

  useEffect(() => {
    if (user) {
      fetchProfile();
      fetchAddresses();
      fetchOrders();
    }
  }, [user]);

  const fetchProfile = async () => {
    try {
      const response = await profileAPI.get(user.id);
      setProfile(response.data);
      setFormData({
        first_name: response.data.first_name || '',
        last_name: response.data.last_name || '',
        email: response.data.email || '',
        phone: response.data.phone || ''
      });
    } catch (err) {
      console.error('Failed to fetch profile');
    }
  };

  const fetchAddresses = async () => {
    try {
      const response = await profileAPI.getAddresses(user.id);
      setAddresses(response.data.addresses);
    } catch (err) {
      console.error('Failed to fetch addresses');
    } finally {
      setLoading(false);
    }
  };

  const fetchOrders = async () => {
    try {
      const response = await profileAPI.getOrders(user.id);
      setOrders(response.data.orders);
    } catch (err) {
      console.error('Failed to fetch orders');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await profileAPI.update(user.id, formData);
      setEditing(false);
      await fetchProfile();
      alert('Profile updated successfully');
    } catch (err) {
      alert('Failed to update profile');
    }
  };

  if (loading) return <div className="container">Loading...</div>;

  return (
    <div className="profile-page container">
      <h1>My Profile</h1>

      <div className="profile-section card">
        <div className="section-header">
          <h2>Personal Information</h2>
          <button
            onClick={() => setEditing(!editing)}
            className="btn-secondary"
          >
            {editing ? 'Cancel' : 'Edit'}
          </button>
        </div>

        {editing ? (
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>First Name</label>
              <input
                type="text"
                value={formData.first_name}
                onChange={(e) => setFormData({ ...formData, first_name: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label>Last Name</label>
              <input
                type="text"
                value={formData.last_name}
                onChange={(e) => setFormData({ ...formData, last_name: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label>Email</label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label>Phone</label>
              <input
                type="tel"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              />
            </div>
            <button type="submit" className="btn-primary">Save Changes</button>
          </form>
        ) : (
          <div className="profile-info">
            <p><strong>Name:</strong> {profile?.first_name} {profile?.last_name}</p>
            <p><strong>Email:</strong> {profile?.email || user.email}</p>
            <p><strong>Phone:</strong> {profile?.phone || 'Not provided'}</p>
          </div>
        )}
      </div>

      <div className="profile-section card">
        <h2>Shipping Addresses</h2>
        {addresses.length === 0 ? (
          <p>No addresses added yet</p>
        ) : (
          <div className="addresses-list">
            {addresses.map((address) => (
              <div key={address.id} className="address-item">
                <p>{address.street_address}</p>
                <p>{address.city}, {address.state} {address.postal_code}</p>
                <p>{address.country}</p>
                {address.is_default && <span className="badge">Default</span>}
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="profile-section card">
        <h2>Order History</h2>
        {orders.length === 0 ? (
          <p>No orders yet</p>
        ) : (
          <div className="orders-list">
            {orders.map((order) => (
              <div key={order.id} className="order-item">
                <p><strong>Order #{order.id}</strong></p>
                <p>Total: ${parseFloat(order.total).toFixed(2)}</p>
                <p>Status: {order.status}</p>
                <p>Date: {new Date(order.created_at).toLocaleDateString()}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default Profile;
