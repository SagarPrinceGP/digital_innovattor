import type { LucideIcon } from 'lucide-react';

interface MetricCardProps {
  label: string;
  value: string | number;
  subtext?: string;
  icon: LucideIcon;
  accent?: 'emerald' | 'indigo' | 'amber' | 'rose' | 'slate';
}

const accentStyles: Record<NonNullable<MetricCardProps['accent']>, string> = {
  emerald: 'bg-emerald-50 text-emerald-600 ring-emerald-200/70',
  indigo: 'bg-indigo-50 text-indigo-600 ring-indigo-200/70',
  amber: 'bg-amber-50 text-amber-600 ring-amber-200/70',
  rose: 'bg-rose-50 text-rose-600 ring-rose-200/70',
  slate: 'bg-slate-100 text-slate-700 ring-slate-200/70',
};

export function MetricCard({
  label,
  value,
  subtext,
  icon: Icon,
  accent = 'emerald',
}: MetricCardProps) {
  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs transition hover:shadow-md">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            {label}
          </p>
          <p className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900">
            {value}
          </p>
          {subtext && (
            <p className="mt-1.5 text-xs font-medium text-slate-500">{subtext}</p>
          )}
        </div>
        <div
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ring-1 ${accentStyles[accent]}`}
        >
          <Icon className="h-5 w-5" />
        </div>
      </div>
    </div>
  );
}
