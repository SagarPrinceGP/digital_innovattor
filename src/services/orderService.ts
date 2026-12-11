import {
  buildSampleOrders,
  calculateDashboardSummary,
  processNewOrder,
  type CutoffEvaluation,
  type DashboardSummary,
  type LunchOrder,
  type OrderInput,
} from '../../shared/tiffinLogic';

export type StorageBackend = 'sqlite-api' | 'browser-storage';

export interface OrdersResponse {
  orders: LunchOrder[];
  summary: DashboardSummary;
  backend: StorageBackend;
}

export interface CreateOrderResult {
  order: LunchOrder;
  cutoff: CutoffEvaluation;
  orders: LunchOrder[];
  summary: DashboardSummary;
  backend: StorageBackend;
}

const LOCAL_STORAGE_KEY = 'annapoorna_lunch_orders_v1';

function readLocalOrders(): LunchOrder[] {
  try {
    const raw = window.localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!raw) {
      const seeded = buildSampleOrders();
      window.localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(seeded));
      return seeded;
    }
    const parsed = JSON.parse(raw) as LunchOrder[];
    return Array.isArray(parsed) ? parsed : buildSampleOrders();
  } catch {
    return buildSampleOrders();
  }
}

function writeLocalOrders(orders: LunchOrder[]): void {
  try {
    window.localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(orders));
  } catch {
    // Ignore storage quota errors in restricted private browsing modes
  }
}

async function isApiAvailable(): Promise<boolean> {
  try {
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 1200);
    const res = await fetch('/api/health', { signal: controller.signal });
    window.clearTimeout(timeout);
    return res.ok;
  } catch {
    return false;
  }
}

export async function fetchOrders(): Promise<OrdersResponse> {
  if (await isApiAvailable()) {
    const res = await fetch('/api/orders');
    if (res.ok) {
      const data = (await res.json()) as { orders: LunchOrder[]; summary: DashboardSummary };
      return { ...data, backend: 'sqlite-api' };
    }
  }

  const orders = readLocalOrders();
  return {
    orders,
    summary: calculateDashboardSummary(orders),
    backend: 'browser-storage',
  };
}

export async function submitOrder(input: OrderInput): Promise<CreateOrderResult> {
  if (await isApiAvailable()) {
    const res = await fetch('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...input,
        submittedAt:
          input.submittedAt instanceof Date
            ? input.submittedAt.toISOString()
            : input.submittedAt,
      }),
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || 'Failed to submit order.');
    }

    return {
      order: data.order,
      cutoff: data.cutoff,
      orders: data.orders,
      summary: data.summary,
      backend: 'sqlite-api',
    };
  }

  const existing = readLocalOrders();
  const result = processNewOrder(input, existing);
  if (result.errors || !result.order) {
    throw new Error(result.errors?.[0] ?? 'Invalid order input.');
  }

  const updated = [...existing, result.order];
  writeLocalOrders(updated);

  return {
    order: result.order,
    cutoff: result.cutoff,
    orders: updated,
    summary: calculateDashboardSummary(updated),
    backend: 'browser-storage',
  };
}

export async function resetSampleData(): Promise<OrdersResponse> {
  if (await isApiAvailable()) {
    const res = await fetch('/api/orders/reset', { method: 'POST' });
    if (res.ok) {
      const data = (await res.json()) as { orders: LunchOrder[]; summary: DashboardSummary };
      return { ...data, backend: 'sqlite-api' };
    }
  }

  const sample = buildSampleOrders();
  writeLocalOrders(sample);
  return {
    orders: sample,
    summary: calculateDashboardSummary(sample),
    backend: 'browser-storage',
  };
}

export async function deleteOrder(orderId: string): Promise<OrdersResponse> {
  if (await isApiAvailable()) {
    const res = await fetch(`/api/orders/${encodeURIComponent(orderId)}`, {
      method: 'DELETE',
    });
    if (res.ok) {
      const data = (await res.json()) as { orders: LunchOrder[]; summary: DashboardSummary };
      return { ...data, backend: 'sqlite-api' };
    }
  }

  const existing = readLocalOrders();
  const updated = existing.filter((o) => o.id !== orderId);
  writeLocalOrders(updated);
  return {
    orders: updated,
    summary: calculateDashboardSummary(updated),
    backend: 'browser-storage',
  };
}
