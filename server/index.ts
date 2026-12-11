import express from 'express';
import cors from 'cors';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  calculateDashboardSummary,
  processNewOrder,
  type OrderInput,
} from '../shared/tiffinLogic.ts';
import {
  clearAllOrders,
  deleteOrderById,
  getAllOrders,
  insertOrder,
  resetToSampleOrders,
} from './db.ts';

const app = express();
const PORT = Number(process.env.PORT || 3001);

app.use(cors());
app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'Annapoorna Smart Lunch API',
    database: 'sqlite',
    timezone: 'Asia/Kolkata',
    cutoff: '10:00 AM IST',
  });
});

app.get('/api/orders', (_req, res) => {
  const orders = getAllOrders();
  const summary = calculateDashboardSummary(orders);
  res.json({ orders, summary });
});

app.post('/api/orders', (req, res) => {
  const body = req.body as Partial<OrderInput>;
  const existingOrders = getAllOrders();

  const input: OrderInput = {
    officeName: String(body.officeName ?? ''),
    contactPerson: String(body.contactPerson ?? ''),
    phoneNumber: String(body.phoneNumber ?? ''),
    vegQuantity: Number(body.vegQuantity ?? 0),
    nonVegQuantity: Number(body.nonVegQuantity ?? 0),
    orderDate: body.orderDate ? String(body.orderDate) : undefined,
    submittedAt: body.submittedAt ? String(body.submittedAt) : new Date().toISOString(),
  };

  const result = processNewOrder(input, existingOrders);

  if (result.errors || !result.order) {
    res.status(400).json({
      error: result.errors?.[0] ?? 'Invalid order input.',
      errors: result.errors ?? ['Invalid order input.'],
    });
    return;
  }

  insertOrder(result.order);
  const updatedOrders = getAllOrders();
  const summary = calculateDashboardSummary(updatedOrders);

  res.status(201).json({
    order: result.order,
    cutoff: result.cutoff,
    orders: updatedOrders,
    summary,
  });
});

app.post('/api/orders/reset', (_req, res) => {
  const orders = resetToSampleOrders();
  const summary = calculateDashboardSummary(orders);
  res.json({ orders, summary });
});

app.delete('/api/orders/:id', (req, res) => {
  const deleted = deleteOrderById(req.params.id);
  if (!deleted) {
    res.status(404).json({ error: 'Order not found.' });
    return;
  }
  const orders = getAllOrders();
  const summary = calculateDashboardSummary(orders);
  res.json({ orders, summary });
});

app.delete('/api/orders', (_req, res) => {
  clearAllOrders();
  const orders: ReturnType<typeof getAllOrders> = [];
  const summary = calculateDashboardSummary(orders);
  res.json({ orders, summary });
});

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const distDir = path.resolve(__dirname, '..', 'dist');

if (fs.existsSync(distDir)) {
  app.use(express.static(distDir));
  app.get('/{*splat}', (req, res, next) => {
    if (req.path.startsWith('/api')) {
      next();
      return;
    }
    res.sendFile(path.join(distDir, 'index.html'));
  });
}

app.listen(PORT, () => {
  console.log(`Annapoorna API server running at http://localhost:${PORT}`);
});
