import { DatabaseSync } from 'node:sqlite';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  buildSampleOrders,
  type KitchenId,
  type LunchOrder,
  type OrderStatus,
} from '../shared/tiffinLogic.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DB_PATH = process.env.SQLITE_DB_PATH || path.join(__dirname, 'annapoorna.db');

const db = new DatabaseSync(DB_PATH);

db.exec(`
  CREATE TABLE IF NOT EXISTS orders (
    id TEXT PRIMARY KEY,
    office_name TEXT NOT NULL,
    contact_person TEXT NOT NULL,
    phone_number TEXT NOT NULL,
    veg_quantity INTEGER NOT NULL,
    non_veg_quantity INTEGER NOT NULL,
    total_boxes INTEGER NOT NULL,
    order_date TEXT NOT NULL,
    submitted_at TEXT NOT NULL,
    submitted_time_ist TEXT NOT NULL,
    status TEXT NOT NULL,
    assigned_kitchen TEXT,
    rejection_reason TEXT,
    created_at TEXT NOT NULL
  );
`);

interface OrderRow {
  id: string;
  office_name: string;
  contact_person: string;
  phone_number: string;
  veg_quantity: number;
  non_veg_quantity: number;
  total_boxes: number;
  order_date: string;
  submitted_at: string;
  submitted_time_ist: string;
  status: string;
  assigned_kitchen: string | null;
  rejection_reason: string | null;
  created_at: string;
}

function rowToOrder(row: OrderRow): LunchOrder {
  return {
    id: row.id,
    officeName: row.office_name,
    contactPerson: row.contact_person,
    phoneNumber: row.phone_number,
    vegQuantity: row.veg_quantity,
    nonVegQuantity: row.non_veg_quantity,
    totalBoxes: row.total_boxes,
    orderDate: row.order_date,
    submittedAt: row.submitted_at,
    submittedTimeIST: row.submitted_time_ist,
    status: row.status as OrderStatus,
    assignedKitchen: (row.assigned_kitchen as KitchenId | null) ?? null,
    rejectionReason: row.rejection_reason ?? null,
    createdAt: row.created_at,
  };
}

export function insertOrder(order: LunchOrder): void {
  const stmt = db.prepare(`
    INSERT INTO orders (
      id, office_name, contact_person, phone_number,
      veg_quantity, non_veg_quantity, total_boxes,
      order_date, submitted_at, submitted_time_ist,
      status, assigned_kitchen, rejection_reason, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  stmt.run(
    order.id,
    order.officeName,
    order.contactPerson,
    order.phoneNumber,
    order.vegQuantity,
    order.nonVegQuantity,
    order.totalBoxes,
    order.orderDate,
    order.submittedAt,
    order.submittedTimeIST,
    order.status,
    order.assignedKitchen,
    order.rejectionReason,
    order.createdAt
  );
}

export function getAllOrders(): LunchOrder[] {
  const rows = db
    .prepare('SELECT * FROM orders ORDER BY submitted_at ASC, created_at ASC')
    .all() as unknown as OrderRow[];
  return rows.map(rowToOrder);
}

export function resetToSampleOrders(): LunchOrder[] {
  db.exec('DELETE FROM orders');
  const sample = buildSampleOrders();
  for (const order of sample) {
    insertOrder(order);
  }
  return getAllOrders();
}

export function clearAllOrders(): void {
  db.exec('DELETE FROM orders');
}

export function deleteOrderById(id: string): boolean {
  const result = db.prepare('DELETE FROM orders WHERE id = ?').run(id);
  return result.changes > 0;
}

// Seed sample data automatically on first launch if database is empty
export function ensureSeeded(): void {
  const countRow = db.prepare('SELECT COUNT(*) as count FROM orders').get() as { count: number };
  if (countRow.count === 0) {
    resetToSampleOrders();
  }
}

ensureSeeded();
