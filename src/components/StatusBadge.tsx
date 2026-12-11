import type { KitchenId, OrderStatus } from '../../shared/tiffinLogic';

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  if (status === 'ACCEPTED') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-600/20">
        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
        Accepted
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-700 ring-1 ring-rose-600/20">
      <span className="h-1.5 w-1.5 rounded-full bg-rose-500" />
      Rejected (Late)
    </span>
  );
}

export function KitchenBadge({ kitchen }: { kitchen: KitchenId | null }) {
  if (kitchen === 'KITCHEN_1') {
    return (
      <span className="inline-flex items-center rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 ring-1 ring-indigo-600/15">
        Kitchen 1
      </span>
    );
  }
  if (kitchen === 'KITCHEN_2') {
    return (
      <span className="inline-flex items-center rounded-md bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-800 ring-1 ring-amber-600/20">
        Kitchen 2
      </span>
    );
  }
  return (
    <span className="inline-flex items-center rounded-md bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-500">
      Excluded
    </span>
  );
}
