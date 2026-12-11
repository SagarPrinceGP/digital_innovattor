import { Menu, Database, HardDrive, PlusCircle, Clock } from 'lucide-react';
import type { StorageBackend } from '../services/orderService';
import type { ActiveTab } from './Sidebar';

interface HeaderBarProps {
  activeTab: ActiveTab;
  onOpenMobile: () => void;
  onNewOrder: () => void;
  istTimeLabel: string;
  istDateLabel: string;
  isCutoffOpen: boolean;
  backend: StorageBackend;
}

const tabMeta: Record<ActiveTab, { title: string; subtitle: string }> = {
  manager: {
    title: 'Manager Operations Dashboard',
    subtitle: 'Track daily office lunch orders, 10:00 AM IST cutoff enforcement, and totals',
  },
  order: {
    title: 'Office Lunch Order Placement',
    subtitle: 'Submit veg & non-veg office lunch counts with instant 10:00 AM IST validation',
  },
  kitchen1: {
    title: 'Kitchen 1 — Dispatch & Prep Board',
    subtitle: 'Assigned office orders, veg/non-veg counts, and total boxes for Kitchen 1',
  },
  kitchen2: {
    title: 'Kitchen 2 — Dispatch & Prep Board',
    subtitle: 'Assigned office orders, veg/non-veg counts, and total boxes for Kitchen 2',
  },
  impact: {
    title: 'Client Value & Operational ROI',
    subtitle: 'Before vs. after impact metrics for Annapoorna Tiffin Centre, Mysuru',
  },
};

export function HeaderBar({
  activeTab,
  onOpenMobile,
  onNewOrder,
  istTimeLabel,
  istDateLabel,
  isCutoffOpen,
  backend,
}: HeaderBarProps) {
  const meta = tabMeta[activeTab];

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/95 px-4 py-3.5 backdrop-blur-md sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onOpenMobile}
            className="rounded-xl border border-slate-200 p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
            aria-label="Open navigation menu"
          >
            <Menu className="h-5 w-5" />
          </button>
          <div>
            <h1 className="font-display text-lg font-bold text-slate-900 sm:text-xl">
              {meta.title}
            </h1>
            <p className="text-xs text-slate-500 sm:text-sm">{meta.subtitle}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Storage Mode Pill */}
          <span
            className="hidden items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-600 md:inline-flex"
            title={
              backend === 'sqlite-api'
                ? 'Connected to Express + SQLite backend'
                : 'Running with persistent browser storage (static deployment mode)'
            }
          >
            {backend === 'sqlite-api' ? (
              <>
                <Database className="h-3.5 w-3.5 text-emerald-600" />
                SQLite API
              </>
            ) : (
              <>
                <HardDrive className="h-3.5 w-3.5 text-indigo-600" />
                Browser Storage
              </>
            )}
          </span>

          {/* IST Cutoff Pill */}
          <div
            className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold ring-1 ${
              isCutoffOpen
                ? 'bg-emerald-50 text-emerald-800 ring-emerald-600/20'
                : 'bg-rose-50 text-rose-800 ring-rose-600/20'
            }`}
          >
            <Clock className="h-3.5 w-3.5" />
            <span>
              {istDateLabel} · {istTimeLabel} IST
            </span>
            <span className="hidden sm:inline">
              ({isCutoffOpen ? 'Cutoff Open' : 'Cutoff Closed ≥ 10 AM'})
            </span>
          </div>

          {activeTab !== 'order' && (
            <button
              type="button"
              onClick={onNewOrder}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-emerald-700"
            >
              <PlusCircle className="h-4 w-4" />
              Place Order
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
