import React, { useState, useEffect } from 'react';
import { getAllOrders, updateOrderStatus } from '../services/api';

const AdminOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [message, setMessage] = useState({ type: '', text: '' });

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const response = await getAllOrders();
      setOrders(response.data);
      setError(null);
    } catch (err) {
      setError('Failed to load orders. Please try again later.');
      console.error('Error fetching orders:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (orderId, newStatus) => {
    try {
      await updateOrderStatus(orderId, newStatus);
      setMessage({
        type: 'success',
        text: 'Order status updated successfully!'
      });
      fetchOrders(); // Refresh orders list
      setTimeout(() => setMessage({ type: '', text: '' }), 3000);
    } catch (err) {
      setMessage({
        type: 'error',
        text: err.response?.data?.error || 'Failed to update order status.'
      });
      setTimeout(() => setMessage({ type: '', text: '' }), 3000);
    }
  };

  if (loading) {
    return <div className="card">Loading orders...</div>;
  }

  return (
    <div>
      <h2>Admin - Order Management</h2>
      <p style={{ marginBottom: '1.5rem', color: '#666' }}>
        View and manage all orders placed on the platform
      </p>

      {message.text && (
        <div className={`alert ${message.type === 'success' ? 'alert-success' : 'alert-error'}`}>
          {message.text}
        </div>
      )}

      {error && (
        <div className="alert alert-error">{error}</div>
      )}

      {orders.length === 0 ? (
        <div className="card">No orders found.</div>
      ) : (
        <div className="card">
          <table className="table">
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Buyer Name</th>
                <th>Product</th>
                <th>Quantity</th>
                <th>Delivery Address</th>
                <th>Status</th>
                <th>Order Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order.id}>
                  <td>{order.order_id}</td>
                  <td>{order.buyer_name}</td>
                  <td>{order.product_name}</td>
                  <td>{order.quantity}</td>
                  <td>{order.delivery_address}</td>
                  <td>
                    <span className={`status-badge ${
                      order.status === 'Delivered' ? 'status-delivered' : 'status-pending'
                    }`}>
                      {order.status}
                    </span>
                  </td>
                  <td>{new Date(order.created_at).toLocaleString()}</td>
                  <td>
                    {order.status === 'Pending' && (
                      <button
                        className="btn btn-success"
                        onClick={() => handleStatusUpdate(order.order_id, 'Delivered')}
                        style={{ padding: '0.5rem 1rem', fontSize: '0.875rem' }}
                      >
                        Mark as Delivered
                      </button>
                    )}
                    {order.status === 'Delivered' && (
                      <span style={{ color: '#666' }}>Completed</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default AdminOrders;

