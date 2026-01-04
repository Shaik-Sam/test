const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Database setup
const dbPath = path.join(__dirname, 'database.sqlite');
const db = new sqlite3.Database(dbPath);

// Initialize database tables
db.serialize(() => {
  // Products table
  db.run(`CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    price_per_unit REAL NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`);

  // Orders table
  db.run(`CREATE TABLE IF NOT EXISTS orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_id TEXT UNIQUE NOT NULL,
    buyer_name TEXT NOT NULL,
    product_name TEXT NOT NULL,
    quantity INTEGER NOT NULL,
    delivery_address TEXT NOT NULL,
    status TEXT DEFAULT 'Pending',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`);

  // Insert sample products if table is empty
  db.get("SELECT COUNT(*) as count FROM products", (err, row) => {
    if (err) {
      console.error('Error checking products:', err);
      return;
    }
    if (row.count === 0) {
      const sampleProducts = [
        { name: 'Tomatoes', price_per_unit: 50 },
        { name: 'Potatoes', price_per_unit: 30 },
        { name: 'Onions', price_per_unit: 40 },
        { name: 'Carrots', price_per_unit: 60 },
        { name: 'Cabbage', price_per_unit: 25 },
        { name: 'Cauliflower', price_per_unit: 45 },
        { name: 'Spinach', price_per_unit: 35 },
        { name: 'Apples', price_per_unit: 80 },
        { name: 'Bananas', price_per_unit: 50 },
        { name: 'Oranges', price_per_unit: 70 }
      ];

      const stmt = db.prepare("INSERT INTO products (name, price_per_unit) VALUES (?, ?)");
      sampleProducts.forEach(product => {
        stmt.run(product.name, product.price_per_unit);
      });
      stmt.finalize();
      console.log('Sample products inserted');
    }
  });
});

// Generate unique order ID
function generateOrderId() {
  return 'ORD' + Date.now() + Math.random().toString(36).substr(2, 5).toUpperCase();
}

// API Routes

// Get all products
app.get('/api/products', (req, res) => {
  db.all("SELECT * FROM products ORDER BY name", (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json(rows);
  });
});

// Place an order
app.post('/api/orders', (req, res) => {
  const { product_name, quantity, buyer_name, delivery_address } = req.body;

  // Validation
  if (!product_name || !quantity || !buyer_name || !delivery_address) {
    return res.status(400).json({ error: 'All fields are required' });
  }

  if (quantity <= 0) {
    return res.status(400).json({ error: 'Quantity must be greater than 0' });
  }

  // Verify product exists
  db.get("SELECT * FROM products WHERE name = ?", [product_name], (err, product) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }

    // Create order
    const orderId = generateOrderId();
    db.run(
      "INSERT INTO orders (order_id, buyer_name, product_name, quantity, delivery_address, status) VALUES (?, ?, ?, ?, ?, ?)",
      [orderId, buyer_name, product_name, quantity, delivery_address, 'Pending'],
      function(err) {
        if (err) {
          return res.status(500).json({ error: err.message });
        }
        res.status(201).json({
          message: 'Order placed successfully',
          order_id: orderId,
          order: {
            id: this.lastID,
            order_id: orderId,
            buyer_name,
            product_name,
            quantity,
            delivery_address,
            status: 'Pending'
          }
        });
      }
    );
  });
});

// Get order status by Order ID
app.get('/api/orders/:orderId', (req, res) => {
  const { orderId } = req.params;

  db.get("SELECT * FROM orders WHERE order_id = ?", [orderId], (err, row) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    if (!row) {
      return res.status(404).json({ error: 'Order not found' });
    }
    res.json(row);
  });
});

// Get all orders (Admin)
app.get('/api/admin/orders', (req, res) => {
  db.all("SELECT * FROM orders ORDER BY created_at DESC", (err, rows) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(rows);
  });
});

// Update order status (Admin)
app.put('/api/admin/orders/:orderId', (req, res) => {
  const { orderId } = req.params;
  const { status } = req.body;

  if (!status || !['Pending', 'Delivered'].includes(status)) {
    return res.status(400).json({ error: 'Status must be either "Pending" or "Delivered"' });
  }

  db.run(
    "UPDATE orders SET status = ? WHERE order_id = ?",
    [status, orderId],
    function(err) {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      if (this.changes === 0) {
        return res.status(404).json({ error: 'Order not found' });
      }

      // Return updated order
      db.get("SELECT * FROM orders WHERE order_id = ?", [orderId], (err, row) => {
        if (err) {
          return res.status(500).json({ error: err.message });
        }
        res.json({
          message: 'Order status updated successfully',
          order: row
        });
      });
    }
  );
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Server is running' });
});

// Start server
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
  console.log(`Database initialized at ${dbPath}`);
});

// Graceful shutdown
process.on('SIGINT', () => {
  db.close((err) => {
    if (err) {
      console.error(err.message);
    }
    console.log('Database connection closed.');
    process.exit(0);
  });
});

