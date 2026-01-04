import React, { useState } from 'react';
import { getOrderStatus } from '../services/api';

const OrderTracking = () => {
  const [orderId, setOrderId] = useState('');
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!orderId.trim()) {
      setError('Please enter an Order ID');
      return;
    }

    setLoading(true);
    setError(null);
    setOrder(null);

    try {
      const response = await getOrderStatus(orderId.trim());
      setOrder(response.data);
    } catch (err) {
      setError(err.response?.data?.error || 'Order not found. Please check your Order ID.');
      setOrder(null);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h2>Track Your Order</h2>
      <p style={{ marginBottom: '1.5rem', color: '#666' }}>
        Enter your Order ID to check the status of your order
      </p>

      <div className="card">
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="orderId">Order ID *</label>
            <input
              type="text"
              id="orderId"
              value={orderId}
              onChange={(e) => setOrderId(e.target.value)}
              placeholder="Enter your Order ID (e.g., ORD1234567890)"
              required
            />
          </div>
          <button type="submit" className="btn" disabled={loading}>
            {loading ? 'Searching...' : 'Track Order'}
          </button>
        </form>
      </div>

      {error && (
        <div className="alert alert-error">{error}</div>
      )}

      {order && (
        <div className="order-tracking">
          <div className="order-info">
            <h2>Order Details</h2>
            <p><strong>Order ID:</strong> {order.order_id}</p>
            <p><strong>Buyer Name:</strong> {order.buyer_name}</p>
            <p><strong>Product:</strong> {order.product_name}</p>
            <p><strong>Quantity:</strong> {order.quantity} units</p>
            <p><strong>Delivery Address:</strong> {order.delivery_address}</p>
            <p>
              <strong>Status:</strong>{' '}
              <span className={`status-badge ${
                order.status === 'Delivered' ? 'status-delivered' : 'status-pending'
              }`}>
                {order.status}
              </span>
            </p>
            <p><strong>Order Date:</strong> {new Date(order.created_at).toLocaleString()}</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default OrderTracking;

