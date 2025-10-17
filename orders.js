
const express = require('express');
const router = express.Router();


let orders = [];
let orderId = 1;


const { products } = require('./productsData');


router.post('/', (req, res) => {
  const { customer_name, items } = req.body;

  if (!customer_name || !Array.isArray(items) || items.length === 0)
    return res.status(400).json({ error: "Invalid order format" });

  let total_price = 0;
  const orderItems = [];

  for (const item of items) {
    const product = products.find(p => p.id === item.product_id);
    if (!product) return res.status(404).json({ error: `Product ID ${item.product_id} not found` });
    if (product.stock < item.quantity)
      return res.status(400).json({ error: `Insufficient stock for ${product.name}` });

    // Reduce stock
    product.stock -= item.quantity;

    // Add item details
    orderItems.push({
      product_id: product.id,
      name: product.name,
      quantity: item.quantity,
      price: product.price
    });

    total_price += product.price * item.quantity;
  }

  const newOrder = {
    id: orderId++,
    customer_name,
    items: orderItems,
    total_price,
    status: 'Pending',
    created_at: new Date().toISOString()
  };

  orders.push(newOrder);
  res.status(201).json(newOrder);
});


router.get('/', (req, res) => {
  res.json(orders);
});

router.get('/:id', (req, res) => {
  const order = orders.find(o => o.id == req.params.id);
  if (!order) return res.status(404).json({ error: "Order not found" });
  res.json(order);
});

router.patch('/:id/status', (req, res) => {
  const order = orders.find(o => o.id == req.params.id);
  if (!order) return res.status(404).json({ error: "Order not found" });

  const { status } = req.body;
  const validStatuses = ["Pending", "Processing", "Shipped", "Delivered", "Cancelled"];
  if (!validStatuses.includes(status))
    return res.status(400).json({ error: `Invalid status. Must be one of: ${validStatuses.join(", ")}` });

  order.status = status;
  res.json({ message: "Order status updated", order });
});


router.get('/:id/status', (req, res) => {
  const order = orders.find(o => o.id == req.params.id);
  if (!order) return res.status(404).json({ error: "Order not found" });
  res.json({ order_id: order.id, status: order.status });
});

module.exports = router;
