import { IndianRupee, Clock, AlertCircle, CheckCircle2 } from 'lucide-react';
import { MetricCard } from './MetricCard';

export function ClientValueView() {
  const dailyBoxes = 250;
  const costPerWastedBox = 80;
  const wastedBoxesPerErrorDay = 15;
  const costPerErrorDay = wastedBoxesPerErrorDay * costPerWastedBox; // ₹1,200
  const workingDaysPerMonth = 24;
  const errorDaysPerMonth = workingDaysPerMonth / 20; // 1.2 days/month (1 in 20 days)
  const monthlyWasteSavings = Math.round(errorDaysPerMonth * costPerErrorDay); // ₹1,440/month
  const annualWasteSavings = monthlyWasteSavings * 12; // ₹17,280/year
  const manualMinutesSavedPerDay = 40; // ~40 mins manual WhatsApp tally + phone calls
  const monthlyHoursSaved = Math.round((manualMinutesSavedPerDay * workingDaysPerMonth) / 60); // 16 hrs/month

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="rounded-2xl border border-emerald-200 bg-gradient-to-br from-emerald-900 via-slate-900 to-slate-950 p-6 text-white shadow-sm sm:p-8">
        <span className="inline-flex rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-semibold text-emerald-300 ring-1 ring-emerald-400/30">
          Brief 3 — Annapoorna Tiffin Centre, Mysuru
        </span>
        <h2 className="mt-3 font-display text-2xl font-extrabold tracking-tight">
          Measurable Client Value: Zero Miscounts & Strict 10:00 AM Cutoff
        </h2>
        <p className="mt-2 max-w-3xl text-sm text-slate-300">
          Annapoorna cooks {dailyBoxes} lunch boxes daily across two kitchens. Replacing manual
          WhatsApp tallying and phone calls with an automated 10:00 AM IST cutoff and live kitchen
          reconciliation eliminates waste, shortages, and late-order disputes.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          label="Cost Per Wrong-Count Day"
          value={`₹${costPerErrorDay.toLocaleString('en-IN')}`}
          subtext="15 wasted/short boxes × ₹80 per box"
          icon={IndianRupee}
          accent="emerald"
        />
        <MetricCard
          label="Est. Monthly Waste Saved"
          value={`₹${monthlyWasteSavings.toLocaleString('en-IN')}`}
          subtext={`1 in 20 days (1.2 days/mo × ₹${costPerErrorDay})`}
          icon={IndianRupee}
          accent="indigo"
        />
        <MetricCard
          label="Annual Food Waste Saved"
          value={`₹${annualWasteSavings.toLocaleString('en-IN')}`}
          subtext="Direct savings across 12 months (24 working days/mo)"
          icon={CheckCircle2}
          accent="amber"
        />
        <MetricCard
          label="Manager Time Saved"
          value={`${monthlyHoursSaved} hrs/mo`}
          subtext="~40 mins/day manual WhatsApp count & kitchen calls"
          icon={Clock}
          accent="slate"
        />
      </div>

      {/* Before vs After Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs">
        <div className="border-b border-slate-100 px-6 py-4">
          <h3 className="font-display text-base font-bold text-slate-900">
            Before vs. After Operational Breakdown (With Arithmetic)
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[600px] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <th className="px-6 py-3.5">Measure</th>
                <th className="px-6 py-3.5">Before (WhatsApp + Phone)</th>
                <th className="px-6 py-3.5">After (Annapoorna Smart System)</th>
                <th className="px-6 py-3.5">Benefit / Working</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              <tr>
                <td className="px-6 py-4 font-semibold text-slate-900">Daily Lunch Boxes</td>
                <td className="px-6 py-4 text-slate-600">250 boxes / day</td>
                <td className="px-6 py-4 font-semibold text-emerald-700">
                  250+ boxes / day (auto-balanced)
                </td>
                <td className="px-6 py-4 text-xs text-slate-600">
                  Kitchen 1 + Kitchen 2 always sum to 100% of accepted boxes
                </td>
              </tr>
              <tr>
                <td className="px-6 py-4 font-semibold text-slate-900">10:00 AM Cutoff Rule</td>
                <td className="px-6 py-4 text-rose-700">
                  Inconsistent; late WhatsApp orders sometimes accepted, causing office complaints
                </td>
                <td className="px-6 py-4 font-semibold text-emerald-700">
                  100% enforced in code (IST &lt; 10:00 AM)
                </td>
                <td className="px-6 py-4 text-xs text-slate-600">
                  Zero unfair exceptions; instant confirmation or rejection receipt
                </td>
              </tr>
              <tr>
                <td className="px-6 py-4 font-semibold text-slate-900">Wrong-Count Days</td>
                <td className="px-6 py-4 text-rose-700">About 1 in 20 days (5% of days)</td>
                <td className="px-6 py-4 font-semibold text-emerald-700">0 days (automated sum)</td>
                <td className="px-6 py-4 text-xs text-slate-600">
                  Eliminates manual hand counting & phone miscommunication
                </td>
              </tr>
              <tr>
                <td className="px-6 py-4 font-semibold text-slate-900">
                  Wasted / Short Boxes
                </td>
                <td className="px-6 py-4 text-rose-700">
                  ~15 boxes × ₹80 = ₹1,200 per incident
                </td>
                <td className="px-6 py-4 font-semibold text-emerald-700">0 boxes wasted</td>
                <td className="px-6 py-4 text-xs text-slate-600">
                  Saves ₹1,200 per avoided incident (₹1,440/mo at 24 working days/mo)
                </td>
              </tr>
              <tr>
                <td className="px-6 py-4 font-semibold text-slate-900">
                  Morning Coordination Time
                </td>
                <td className="px-6 py-4 text-slate-600">
                  ~40 mins/day tallying & phoning kitchens
                </td>
                <td className="px-6 py-4 font-semibold text-emerald-700">
                  &lt; 2 mins/day (live kitchen dashboards)
                </td>
                <td className="px-6 py-4 text-xs text-slate-600">
                  Saves ~16 hours/month of manager time
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50/70 p-4 text-xs text-amber-950">
        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
        <p>
          <strong>Note on calculation assumptions:</strong> Baseline figures (250 boxes/day, 1 in 20
          days wrong count, ~15 boxes short/wasted, ₹80 cost per box) come directly from Brief 3 of
          the DI Sprint Pack 2027. Monthly estimates assume 24 working days per month (24 ÷ 20 = 1.2
          wrong-count days/month × ₹1,200 = ₹1,440/month).
        </p>
      </div>
    </div>
  );
}
