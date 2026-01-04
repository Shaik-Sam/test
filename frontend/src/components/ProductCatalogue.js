import React, { useState, useEffect } from 'react';
import { getProducts } from '../services/api';

const ProductCatalogue = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const response = await getProducts();
      setProducts(response.data);
      setError(null);
    } catch (err) {
      setError('Failed to load products. Please try again later.');
      console.error('Error fetching products:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="card">Loading products...</div>;
  }

  if (error) {
    return <div className="alert alert-error">{error}</div>;
  }

  return (
    <div>
      <h2>Product Catalogue</h2>
      <p style={{ marginBottom: '1.5rem', color: '#666' }}>
        Browse our selection of fresh vegetables and fruits
      </p>
      
      {products.length === 0 ? (
        <div className="card">No products available at the moment.</div>
      ) : (
        <div className="product-grid">
          {products.map((product) => (
            <div key={product.id} className="product-card">
              <h3>{product.name}</h3>
              <div className="price">₹{product.price_per_unit} / unit</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ProductCatalogue;

