import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import ProductCatalogue from './components/ProductCatalogue';
import OrderForm from './components/OrderForm';
import OrderTracking from './components/OrderTracking';
import AdminOrders from './components/AdminOrders';
import './App.css';

function App() {
  return (
    <Router>
      <div className="App">
        <nav className="navbar">
          <h1>🥬 Vegetable Ordering Platform</h1>
          <Link to="/">Products</Link>
          <Link to="/order">Place Order</Link>
          <Link to="/track">Track Order</Link>
          <Link to="/admin">Admin</Link>
        </nav>

        <div className="container">
          <Routes>
            <Route path="/" element={<ProductCatalogue />} />
            <Route path="/order" element={<OrderForm />} />
            <Route path="/track" element={<OrderTracking />} />
            <Route path="/admin" element={<AdminOrders />} />
          </Routes>
        </div>
      </div>
    </Router>
  );
}

export default App;

