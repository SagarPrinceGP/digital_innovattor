import { useMemo, useState } from 'react';
import {
  PackageCheck,
  Leaf,
  Drumstick,
  XCircle,
  Search,
  Download,
  Trash2,
  Filter,
  CheckCircle2,
} from 'lucide-react';
import {
  exportOrdersToCSV,
  type DashboardSummary,
  type LunchOrder,
} from '../../shared/tiffinLogic';
import { MetricCard } from './MetricCard';
import { DistributionCharts } from './DistributionCharts';
import { KitchenBadge, OrderStatusBadge } from './StatusBadge';

interface ManagerDashboardProps {
  orders: LunchOrder[];
  summary: DashboardSummary;
  onDeleteOrder: (orderId: string) => Promise<void>;
}

export function ManagerDashboard({
  orders,
  summary,
  onDeleteOrder,
}: ManagerDashboardProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'ACCEPTED' | 'REJECTED'>('ALL');
  const [kitchenFilter, setKitchenFilter] = useState<'ALL' | 'KITCHEN_1' | 'KITCHEN_2'>('ALL');
  const [mealFilter, setMealFilter] = useState<'ALL' | 'VEG_ONLY' | 'HAS_NON_VEG'>('ALL');
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [exportSuccess, setExportSuccess] = useState(false);

  const filteredOrders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return orders.filter((order) => {
      if (statusFilter !== 'ALL' && order.status !== statusFilter) return false;
      if (kitchenFilter !== 'ALL' && order.assignedKitchen !== kitchenFilter) return false;
      if (mealFilter === 'VEG_ONLY' && order.nonVegQuantity > 0) return false;
      if (mealFilter === 'HAS_NON_VEG' && order.nonVegQuantity === 0) return false;

      if (!q) return true;
      return (
        order.id.toLowerCase().includes(q) ||
        order.officeName.toLowerCase().includes(q) ||
        order.contactPerson.toLowerCase().includes(q) ||
        order.phoneNumber.toLowerCase().includes(q)
      );
    });
  }, [orders, searchQuery, statusFilter, kitchenFilter, mealFilter]);

  const handleExportCSV = () => {
    const csv = exportOrdersToCSV(filteredOrders);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const dateStamp = orders[0]?.orderDate ?? new Date().toISOString().slice(0, 10);
    link.href = url;
    link.setAttribute('download', `annapoorna-orders-${dateStamp}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setExportSuccess(true);
    window.setTimeout(() => setExportSuccess(false), 3000);
  };

  const handleDelete = async (orderId: string) => {
    setDeletingId(orderId);
    try {
      await onDeleteOrder(orderId);
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          label="Total Accepted Boxes"
          value={summary.totalAcceptedBoxes}
          subtext={`${summary.acceptedOrdersCount} accepted office ${
            summary.acceptedOrdersCount === 1 ? 'order' : 'orders'
          }`}
          icon={PackageCheck}
          accent="emerald"
        />
        <MetricCard
          label="Veg Lunch Boxes"
          value={summary.acceptedVegBoxes}
          subtext={`Kitchen 1: ${summary.kitchen1.vegBoxes} · Kitchen 2: ${summary.kitchen2.vegBoxes}`}
          icon={Leaf}
          accent="indigo"
        />
        <MetricCard
          label="Non-Veg Lunch Boxes"
          value={summary.acceptedNonVegBoxes}
          subtext={`Kitchen 1: ${summary.kitchen1.nonVegBoxes} · Kitchen 2: ${summary.kitchen2.nonVegBoxes}`}
          icon={Drumstick}
          accent="amber"
        />
        <MetricCard
          label="Rejected Late Orders"
          value={summary.rejectedOrdersCount}
          subtext={`${summary.totalRejectedBoxes} boxes excluded (≥ 10:00 AM IST)`}
          icon={XCircle}
          accent="rose"
        />
      </div>

      {/* Charts */}
      <DistributionCharts summary={summary} />

      {/* Orders Table Card */}
      <div className="rounded-2xl border border-slate-200/80 bg-white shadow-xs">
        <div className="flex flex-col justify-between gap-4 border-b border-slate-100 p-5 lg:flex-row lg:items-center">
          <div>
            <h2 className="font-display text-base font-bold text-slate-900">
              All Office Lunch Orders
            </h2>
            <p className="text-xs text-slate-500">
              Showing {filteredOrders.length} of {orders.length} logged orders
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {exportSuccess && (
              <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1.5 text-xs font-semibold text-emerald-700">
                <CheckCircle2 className="h-3.5 w-3.5" />
                CSV Downloaded
              </span>
            )}
            <button
              type="button"
              onClick={handleExportCSV}
              disabled={filteredOrders.length === 0}
              className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition hover:bg-slate-800 disabled:opacity-40"
            >
              <Download className="h-3.5 w-3.5" />
              Export CSV ({filteredOrders.length})
            </button>
          </div>
        </div>

        {/* Search & Filters */}
        <div className="grid grid-cols-1 gap-3 border-b border-slate-100 bg-slate-50/60 p-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search office, ID, contact..."
              className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-3 text-xs text-slate-900 outline-none focus:border-emerald-500"
            />
          </div>

          <div className="relative">
            <Filter className="pointer-events-none absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
            <select
              aria-label="Filter by order status"
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(e.target.value as 'ALL' | 'ACCEPTED' | 'REJECTED')
              }
              className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-3 text-xs font-medium text-slate-700 outline-none focus:border-emerald-500"
            >
              <option value="ALL">All Statuses ({orders.length})</option>
              <option value="ACCEPTED">Accepted Only ({summary.acceptedOrdersCount})</option>
              <option value="REJECTED">Rejected Only ({summary.rejectedOrdersCount})</option>
            </select>
          </div>

          <select
            aria-label="Filter by kitchen"
            value={kitchenFilter}
            onChange={(e) =>
              setKitchenFilter(e.target.value as 'ALL' | 'KITCHEN_1' | 'KITCHEN_2')
            }
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 outline-none focus:border-emerald-500"
          >
            <option value="ALL">All Kitchens</option>
            <option value="KITCHEN_1">
              Kitchen 1 ({summary.kitchen1.orderCount} orders)
            </option>
            <option value="KITCHEN_2">
              Kitchen 2 ({summary.kitchen2.orderCount} orders)
            </option>
          </select>

          <select
            aria-label="Filter by meal type"
            value={mealFilter}
            onChange={(e) =>
              setMealFilter(e.target.value as 'ALL' | 'VEG_ONLY' | 'HAS_NON_VEG')
            }
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 outline-none focus:border-emerald-500"
          >
            <option value="ALL">All Meal Types</option>
            <option value="VEG_ONLY">Veg-Only Orders</option>
            <option value="HAS_NON_VEG">Includes Non-Veg</option>
          </select>
        </div>

        {/* Responsive Table */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[780px] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-100 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <th className="px-5 py-3.5">Order ID</th>
                <th className="px-5 py-3.5">Office & Contact</th>
                <th className="px-5 py-3.5">Time (IST)</th>
                <th className="px-4 py-3.5 text-right">Veg</th>
                <th className="px-4 py-3.5 text-right">Non-Veg</th>
                <th className="px-4 py-3.5 text-right">Total</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5">Kitchen</th>
                <th className="px-4 py-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan={9} className="px-5 py-10 text-center text-sm text-slate-500">
                    No orders match your current search or filter criteria.
                  </td>
                </tr>
              ) : (
                filteredOrders.map((order) => (
                  <tr
                    key={order.id}
                    className={`transition hover:bg-slate-50/80 ${
                      order.status === 'REJECTED' ? 'bg-rose-50/20' : ''
                    }`}
                  >
                    <td className="px-5 py-3.5 font-mono text-xs font-semibold text-slate-700">
                      {order.id}
                    </td>
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-slate-900">{order.officeName}</p>
                      <p className="text-xs text-slate-500">
                        {order.contactPerson} · {order.phoneNumber}
                      </p>
                    </td>
                    <td className="px-5 py-3.5">
                      <p className="font-medium text-slate-800">{order.submittedTimeIST}</p>
                      <p className="text-[11px] text-slate-400">{order.orderDate}</p>
                    </td>
                    <td className="px-4 py-3.5 text-right font-semibold text-emerald-700">
                      {order.vegQuantity}
                    </td>
                    <td className="px-4 py-3.5 text-right font-semibold text-amber-700">
                      {order.nonVegQuantity}
                    </td>
                    <td className="px-4 py-3.5 text-right font-bold text-slate-900">
                      {order.totalBoxes}
                    </td>
                    <td className="px-5 py-3.5">
                      <OrderStatusBadge status={order.status} />
                      {order.rejectionReason && (
                        <p className="mt-1 max-w-[200px] text-[10px] text-rose-600">
                          {order.rejectionReason}
                        </p>
                      )}
                    </td>
                    <td className="px-5 py-3.5">
                      <KitchenBadge kitchen={order.assignedKitchen} />
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => handleDelete(order.id)}
                        disabled={deletingId === order.id}
                        className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 disabled:opacity-40"
                        title="Delete order"
                        aria-label={`Delete order ${order.id}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
