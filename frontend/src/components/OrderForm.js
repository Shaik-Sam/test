import React, { useState, useEffect } from 'react';
import { placeOrder, getProducts } from '../services/api';

const OrderForm = () => {
  const [products, setProducts] = useState([]);
  const [formData, setFormData] = useState({
    product_name: '',
    quantity: '',
    buyer_name: '',
    delivery_address: ''
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [orderId, setOrderId] = useState(null);

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const response = await getProducts();
      setProducts(response.data);
    } catch (err) {
      console.error('Error fetching products:', err);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: '', text: '' });

    try {
      const orderData = {
        ...formData,
        quantity: parseInt(formData.quantity)
      };

      const response = await placeOrder(orderData);
      setMessage({
        type: 'success',
        text: 'Order placed successfully!'
      });
      setOrderId(response.data.order_id);
      
      // Reset form
      setFormData({
        product_name: '',
        quantity: '',
        buyer_name: '',
        delivery_address: ''
      });
    } catch (err) {
      setMessage({
        type: 'error',
        text: err.response?.data?.error || 'Failed to place order. Please try again.'
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h2>Place an Order</h2>
      
      {message.text && (
        <div className={`alert ${message.type === 'success' ? 'alert-success' : 'alert-error'}`}>
          {message.text}
          {orderId && (
            <div style={{ marginTop: '0.5rem' }}>
              <strong>Order ID: {orderId}</strong>
              <p style={{ marginTop: '0.5rem', fontSize: '0.9rem' }}>
                Save this Order ID to track your order later.
              </p>
            </div>
          )}
        </div>
      )}

      <div className="card">
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="product_name">Select Product *</label>
            <select
              id="product_name"
              name="product_name"
              value={formData.product_name}
              onChange={handleChange}
              required
            >
              <option value="">Choose a product...</option>
              {products.map((product) => (
                <option key={product.id} value={product.name}>
                  {product.name} - ₹{product.price_per_unit}/unit
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="quantity">Quantity *</label>
            <input
              type="number"
              id="quantity"
              name="quantity"
              value={formData.quantity}
              onChange={handleChange}
              min="1"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="buyer_name">Your Name *</label>
            <input
              type="text"
              id="buyer_name"
              name="buyer_name"
              value={formData.buyer_name}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="delivery_address">Delivery Address *</label>
            <textarea
              id="delivery_address"
              name="delivery_address"
              value={formData.delivery_address}
              onChange={handleChange}
              required
            />
          </div>

          <button type="submit" className="btn" disabled={loading}>
            {loading ? 'Placing Order...' : 'Place Order'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default OrderForm;

