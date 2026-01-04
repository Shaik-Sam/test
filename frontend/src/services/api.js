import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const getProducts = () => {
  return api.get('/products');
};

export const placeOrder = (orderData) => {
  return api.post('/orders', orderData);
};

export const getOrderStatus = (orderId) => {
  return api.get(`/orders/${orderId}`);
};

export const getAllOrders = () => {
  return api.get('/admin/orders');
};

export const updateOrderStatus = (orderId, status) => {
  return api.put(`/admin/orders/${orderId}`, { status });
};

export default api;

