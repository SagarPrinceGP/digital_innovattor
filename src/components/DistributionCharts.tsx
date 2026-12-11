import type { DashboardSummary } from '../../shared/tiffinLogic';

interface DistributionChartsProps {
  summary: DashboardSummary;
}

export function DistributionCharts({ summary }: DistributionChartsProps) {
  const total = summary.totalAcceptedBoxes;
  const vegPct = total > 0 ? Math.round((summary.acceptedVegBoxes / total) * 100) : 0;
  const nonVegPct = total > 0 ? 100 - vegPct : 0;

  // SVG Donut circumference for r=44
  const radius = 44;
  const circumference = 2 * Math.PI * radius;
  const vegStroke = total > 0 ? (summary.acceptedVegBoxes / total) * circumference : 0;
  const nonVegStroke = total > 0 ? (summary.acceptedNonVegBoxes / total) * circumference : 0;

  const maxKitchenBoxes = Math.max(
    summary.kitchen1.totalBoxes,
    summary.kitchen2.totalBoxes,
    1
  );

  const k1Share =
    total > 0 ? Math.round((summary.kitchen1.totalBoxes / total) * 100) : 0;
  const k2Share = total > 0 ? 100 - k1Share : 0;

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
      {/* Veg vs Non-Veg Donut Card */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-display text-sm font-bold text-slate-900">
              Accepted Meal Mix (Veg vs. Non-Veg)
            </h3>
            <p className="text-xs text-slate-500">
              Strictly excludes rejected orders after 10:00 AM IST
            </p>
          </div>
          <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">
            {total} boxes
          </span>
        </div>

        <div className="mt-5 flex flex-col items-center gap-6 sm:flex-row">
          <div className="relative flex h-32 w-32 shrink-0 items-center justify-center">
            <svg viewBox="0 0 112 112" className="h-full w-full -rotate-90">
              <circle
                cx="56"
                cy="56"
                r={radius}
                fill="none"
                stroke="#f1f5f9"
                strokeWidth="14"
              />
              {total > 0 && (
                <>
                  <circle
                    cx="56"
                    cy="56"
                    r={radius}
                    fill="none"
                    stroke="#10b981"
                    strokeWidth="14"
                    strokeDasharray={`${vegStroke} ${circumference}`}
                    strokeLinecap="butt"
                  />
                  <circle
                    cx="56"
                    cy="56"
                    r={radius}
                    fill="none"
                    stroke="#f59e0b"
                    strokeWidth="14"
                    strokeDasharray={`${nonVegStroke} ${circumference}`}
                    strokeDashoffset={-vegStroke}
                    strokeLinecap="butt"
                  />
                </>
              )}
            </svg>
            <div className="absolute text-center">
              <p className="text-xl font-extrabold text-slate-900">{total}</p>
              <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                Accepted
              </p>
            </div>
          </div>

          <div className="w-full flex-1 space-y-3">
            <div className="rounded-xl bg-emerald-50/70 p-3 ring-1 ring-emerald-200/60">
              <div className="flex items-center justify-between text-xs font-semibold">
                <span className="flex items-center gap-2 text-emerald-900">
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
                  Veg Lunch Boxes
                </span>
                <span className="text-emerald-800">
                  {summary.acceptedVegBoxes} ({vegPct}%)
                </span>
              </div>
              <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-emerald-100">
                <div
                  className="h-full rounded-full bg-emerald-500 transition-all duration-300"
                  style={{ width: `${vegPct}%` }}
                />
              </div>
            </div>

            <div className="rounded-xl bg-amber-50/70 p-3 ring-1 ring-amber-200/60">
              <div className="flex items-center justify-between text-xs font-semibold">
                <span className="flex items-center gap-2 text-amber-900">
                  <span className="h-2.5 w-2.5 rounded-full bg-amber-500" />
                  Non-Veg Lunch Boxes
                </span>
                <span className="text-amber-800">
                  {summary.acceptedNonVegBoxes} ({nonVegPct}%)
                </span>
              </div>
              <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-amber-100">
                <div
                  className="h-full rounded-full bg-amber-500 transition-all duration-300"
                  style={{ width: `${nonVegPct}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Kitchen 1 vs Kitchen 2 Load Distribution */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-display text-sm font-bold text-slate-900">
              Kitchen Load Balancing (K1 vs. K2)
            </h3>
            <p className="text-xs text-slate-500">
              Auto-distributed accepted orders across both Mysuru kitchens
            </p>
          </div>
          <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
            Reconciled: {summary.kitchen1.totalBoxes + summary.kitchen2.totalBoxes} / {total}
          </span>
        </div>

        <div className="mt-5 space-y-5">
          {[
            { kitchen: summary.kitchen1, share: k1Share, badgeColor: 'bg-indigo-600' },
            { kitchen: summary.kitchen2, share: k2Share, badgeColor: 'bg-amber-600' },
          ].map(({ kitchen, share }) => {
            const vegBarWidth = (kitchen.vegBoxes / maxKitchenBoxes) * 100;
            const nonVegBarWidth = (kitchen.nonVegBoxes / maxKitchenBoxes) * 100;
            return (
              <div key={kitchen.kitchenId} className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <div>
                    <span className="font-bold text-slate-900">{kitchen.name}</span>
                    <span className="ml-2 text-slate-500">
                      ({kitchen.orderCount} {kitchen.orderCount === 1 ? 'office' : 'offices'} ·{' '}
                      {share}% load)
                    </span>
                  </div>
                  <span className="font-bold text-slate-900">
                    {kitchen.totalBoxes} boxes
                  </span>
                </div>

                <div className="flex h-6 w-full overflow-hidden rounded-lg bg-slate-100 p-0.5">
                  {kitchen.vegBoxes > 0 && (
                    <div
                      className="flex h-full items-center justify-center rounded-l-md bg-emerald-500 text-[10px] font-bold text-white transition-all duration-300"
                      style={{ width: `${vegBarWidth}%` }}
                      title={`Veg: ${kitchen.vegBoxes}`}
                    >
                      {kitchen.vegBoxes >= 10 ? `${kitchen.vegBoxes}V` : ''}
                    </div>
                  )}
                  {kitchen.nonVegBoxes > 0 && (
                    <div
                      className={`flex h-full items-center justify-center bg-amber-500 text-[10px] font-bold text-white transition-all duration-300 ${
                        kitchen.vegBoxes === 0 ? 'rounded-l-md' : ''
                      } rounded-r-md`}
                      style={{ width: `${nonVegBarWidth}%` }}
                      title={`Non-Veg: ${kitchen.nonVegBoxes}`}
                    >
                      {kitchen.nonVegBoxes >= 10 ? `${kitchen.nonVegBoxes}NV` : ''}
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-4 text-[11px] text-slate-600">
                  <span>
                    Veg: <strong className="text-emerald-700">{kitchen.vegBoxes}</strong>
                  </span>
                  <span>
                    Non-Veg: <strong className="text-amber-700">{kitchen.nonVegBoxes}</strong>
                  </span>
                </div>
              </div>
            );
          })}

          {summary.rejectedOrdersCount > 0 && (
            <div className="rounded-xl border border-rose-200/80 bg-rose-50/70 px-3.5 py-2.5 text-xs text-rose-800">
              <strong>{summary.rejectedOrdersCount}</strong> late order(s) (
              <strong>{summary.totalRejectedBoxes}</strong> boxes) rejected after 10:00 AM IST and
              excluded from kitchen totals.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
