// app.js
const express = require('express');
const app = express();
const ordersRouter = require('./orders');
const { products } = require('./productsData');

const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());

// Root route
app.get('/', (req, res) => {
  res.send("🛍️ Welcome to the Simple E-commerce API!");
});

// Product routes
app.get('/api/products', (req, res) => {
  res.json(products);
});

app.get('/api/products/:id', (req, res) => {
  const product = products.find(p => p.id == req.params.id);
  if (!product) return res.status(404).json({ error: "Product not found" });
  res.json(product);
});

// Order routes (imported)
app.use('/api/orders', ordersRouter);

// Start the server
app.listen(PORT, () => console.log(`🚀 E-commerce API running on http://localhost:${PORT}`));
