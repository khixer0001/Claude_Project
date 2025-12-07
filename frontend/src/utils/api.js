import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  register: (data) => api.post('/api/auth/register', data),
  login: (data) => api.post('/api/auth/login', data),
  me: () => api.get('/api/auth/me'),
  verify: () => api.get('/api/auth/verify')
};

export const itemsAPI = {
  getAll: (params) => api.get('/api/items', { params }),
  getById: (id) => api.get(`/api/items/${id}`),
  create: (data) => api.post('/api/items', data),
  update: (id, data) => api.put(`/api/items/${id}`, data),
  delete: (id) => api.delete(`/api/items/${id}`),
  search: (query) => api.get(`/api/items/search/${query}`)
};

export const cartAPI = {
  get: (userId) => api.get(`/api/cart/${userId}`),
  addItem: (userId, data) => api.post(`/api/cart/${userId}/items`, data),
  updateItem: (userId, itemId, data) => api.put(`/api/cart/${userId}/items/${itemId}`, data),
  removeItem: (userId, itemId) => api.delete(`/api/cart/${userId}/items/${itemId}`),
  clear: (userId) => api.delete(`/api/cart/${userId}`)
};

export const profileAPI = {
  get: (userId) => api.get(`/api/profile/${userId}`),
  update: (userId, data) => api.post(`/api/profile/${userId}`, data),
  getAddresses: (userId) => api.get(`/api/profile/${userId}/addresses`),
  addAddress: (userId, data) => api.post(`/api/profile/${userId}/addresses`, data),
  updateAddress: (userId, addressId, data) => api.put(`/api/profile/${userId}/addresses/${addressId}`, data),
  deleteAddress: (userId, addressId) => api.delete(`/api/profile/${userId}/addresses/${addressId}`),
  getOrders: (userId) => api.get(`/api/profile/${userId}/orders`)
};

export const chatAPI = {
  getConversations: (userId) => api.get(`/api/chat/conversations/${userId}`),
  getMessages: (conversationId, params) => api.get(`/api/chat/conversations/${conversationId}/messages`, { params }),
  createConversation: (data) => api.post('/api/chat/conversations', data),
  sendMessage: (data) => api.post('/api/chat/messages', data),
  markAsRead: (conversationId, data) => api.put(`/api/chat/conversations/${conversationId}/read`, data),
  closeConversation: (conversationId) => api.put(`/api/chat/conversations/${conversationId}/close`)
};

export default api;
