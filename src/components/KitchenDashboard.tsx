import {
  ChefHat,
  Leaf,
  Drumstick,
  PackageCheck,
  Building2,
  Printer,
  ShieldCheck,
  ArrowLeftRight,
} from 'lucide-react';
import type { DashboardSummary, KitchenSummary } from '../../shared/tiffinLogic';
import { MetricCard } from './MetricCard';
import type { ActiveTab } from './Sidebar';

interface KitchenDashboardProps {
  kitchen: KitchenSummary;
  otherKitchen: KitchenSummary;
  summary: DashboardSummary;
  onSwitchKitchen: (tab: ActiveTab) => void;
}

export function KitchenDashboard({
  kitchen,
  otherKitchen,
  summary,
  onSwitchKitchen,
}: KitchenDashboardProps) {
  const isKitchen1 = kitchen.kitchenId === 'KITCHEN_1';
  const loadPct =
    summary.totalAcceptedBoxes > 0
      ? Math.round((kitchen.totalBoxes / summary.totalAcceptedBoxes) * 100)
      : 0;

  return (
    <div className="space-y-6">
      {/* Kitchen Header Card */}
      <div
        className={`flex flex-col justify-between gap-4 rounded-2xl border p-6 sm:flex-row sm:items-center ${
          isKitchen1
            ? 'border-indigo-200 bg-gradient-to-r from-indigo-50 via-white to-slate-50'
            : 'border-amber-200 bg-gradient-to-r from-amber-50 via-white to-slate-50'
        }`}
      >
        <div className="flex items-start gap-4">
          <div
            className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-white shadow-sm ${
              isKitchen1 ? 'bg-indigo-600' : 'bg-amber-600'
            }`}
          >
            <ChefHat className="h-6 w-6" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h2 className="font-display text-xl font-extrabold text-slate-900">
                {kitchen.name} Prep Sheet
              </h2>
              <span
                className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                  isKitchen1
                    ? 'bg-indigo-100 text-indigo-800'
                    : 'bg-amber-100 text-amber-900'
                }`}
              >
                {loadPct}% of Today&apos;s Accepted Load
              </span>
            </div>
            <p className="mt-1 text-xs text-slate-600 sm:text-sm">{kitchen.subtitle}</p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => onSwitchKitchen(isKitchen1 ? 'kitchen2' : 'kitchen1')}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <ArrowLeftRight className="h-3.5 w-3.5" />
            Switch to {otherKitchen.name} ({otherKitchen.totalBoxes} boxes)
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800"
          >
            <Printer className="h-3.5 w-3.5" />
            Print Kitchen Sheet
          </button>
        </div>
      </div>

      {/* Kitchen KPIs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          label={`${kitchen.name} Total Boxes`}
          value={kitchen.totalBoxes}
          subtext={`Out of ${summary.totalAcceptedBoxes} total accepted boxes`}
          icon={PackageCheck}
          accent={isKitchen1 ? 'indigo' : 'amber'}
        />
        <MetricCard
          label="Veg Boxes to Cook"
          value={kitchen.vegBoxes}
          subtext={`Total accepted veg across kitchens: ${summary.acceptedVegBoxes}`}
          icon={Leaf}
          accent="emerald"
        />
        <MetricCard
          label="Non-Veg Boxes to Cook"
          value={kitchen.nonVegBoxes}
          subtext={`Total accepted non-veg across kitchens: ${summary.acceptedNonVegBoxes}`}
          icon={Drumstick}
          accent="amber"
        />
        <MetricCard
          label="Assigned Offices"
          value={kitchen.orderCount}
          subtext="Only orders accepted before 10:00 AM IST"
          icon={Building2}
          accent="slate"
        />
      </div>

      {/* Reconciliation Guarantee Banner */}
      <div className="flex flex-col justify-between gap-3 rounded-2xl border border-emerald-200/80 bg-emerald-50/60 px-5 py-4 sm:flex-row sm:items-center">
        <div className="flex items-center gap-3 text-xs text-emerald-950 sm:text-sm">
          <ShieldCheck className="h-5 w-5 shrink-0 text-emerald-600" />
          <span>
            <strong>Auto-Reconciled Count:</strong> Kitchen 1 ({summary.kitchen1.totalBoxes}) +
            Kitchen 2 ({summary.kitchen2.totalBoxes}) ={' '}
            <strong>{summary.totalAcceptedBoxes}</strong> accepted boxes (Veg:{' '}
            {summary.acceptedVegBoxes}, Non-Veg: {summary.acceptedNonVegBoxes}).{' '}
            {summary.rejectedOrdersCount} rejected late order(s) excluded.
          </span>
        </div>
      </div>

      {/* Assigned Office Orders Table */}
      <div className="rounded-2xl border border-slate-200/80 bg-white shadow-xs">
        <div className="border-b border-slate-100 px-5 py-4">
          <h3 className="font-display text-base font-bold text-slate-900">
            Assigned Office Orders for {kitchen.name}
          </h3>
          <p className="text-xs text-slate-500">
            Verified pre-10:00 AM IST orders allocated to {kitchen.name}
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-100 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <th className="px-5 py-3.5">Order ID</th>
                <th className="px-5 py-3.5">Office Name</th>
                <th className="px-5 py-3.5">Contact Person</th>
                <th className="px-5 py-3.5">Submitted (IST)</th>
                <th className="px-4 py-3.5 text-right">Veg</th>
                <th className="px-4 py-3.5 text-right">Non-Veg</th>
                <th className="px-5 py-3.5 text-right">Total Boxes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {kitchen.orders.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-5 py-10 text-center text-sm text-slate-500">
                    No accepted orders are currently assigned to {kitchen.name}.
                  </td>
                </tr>
              ) : (
                kitchen.orders.map((order) => (
                  <tr key={order.id} className="hover:bg-slate-50/80">
                    <td className="px-5 py-3.5 font-mono text-xs font-semibold text-slate-700">
                      {order.id}
                    </td>
                    <td className="px-5 py-3.5 font-semibold text-slate-900">
                      {order.officeName}
                    </td>
                    <td className="px-5 py-3.5 text-xs text-slate-600">
                      {order.contactPerson} · {order.phoneNumber}
                    </td>
                    <td className="px-5 py-3.5 text-xs font-medium text-slate-700">
                      {order.submittedTimeIST}
                    </td>
                    <td className="px-4 py-3.5 text-right font-semibold text-emerald-700">
                      {order.vegQuantity}
                    </td>
                    <td className="px-4 py-3.5 text-right font-semibold text-amber-700">
                      {order.nonVegQuantity}
                    </td>
                    <td className="px-5 py-3.5 text-right font-extrabold text-slate-900">
                      {order.totalBoxes}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
            {kitchen.orders.length > 0 && (
              <tfoot>
                <tr className="border-t-2 border-slate-200 bg-slate-50 font-bold text-slate-900">
                  <td colSpan={4} className="px-5 py-3.5 text-xs uppercase tracking-wider">
                    {kitchen.name} Prep Total
                  </td>
                  <td className="px-4 py-3.5 text-right text-emerald-700">
                    {kitchen.vegBoxes}
                  </td>
                  <td className="px-4 py-3.5 text-right text-amber-700">
                    {kitchen.nonVegBoxes}
                  </td>
                  <td className="px-5 py-3.5 text-right text-base">{kitchen.totalBoxes}</td>
                </tr>
              </tfoot>
            )}
          </table>
        </div>
      </div>
    </div>
  );
}
