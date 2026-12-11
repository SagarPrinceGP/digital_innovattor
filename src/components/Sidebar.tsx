import {
  LayoutDashboard,
  ClipboardPlus,
  ChefHat,
  TrendingUp,
  Clock,
  RotateCcw,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import type { DashboardSummary } from '../../shared/tiffinLogic';

export type ActiveTab = 'manager' | 'order' | 'kitchen1' | 'kitchen2' | 'impact';

interface SidebarProps {
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  summary: DashboardSummary;
  isCutoffOpen: boolean;
  istTimeLabel: string;
  onResetSample: () => void;
  isResetting: boolean;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export function Sidebar({
  activeTab,
  onSelectTab,
  summary,
  isCutoffOpen,
  istTimeLabel,
  onResetSample,
  isResetting,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const navItems: Array<{
    id: ActiveTab;
    label: string;
    icon: typeof LayoutDashboard;
    badge?: string | number;
    badgeTone?: string;
  }> = [
    {
      id: 'manager',
      label: 'Manager Dashboard',
      icon: LayoutDashboard,
      badge: summary.totalOrders,
      badgeTone: 'bg-slate-800 text-slate-200',
    },
    {
      id: 'order',
      label: 'Place Office Order',
      icon: ClipboardPlus,
      badge: isCutoffOpen ? 'OPEN' : 'CLOSED',
      badgeTone: isCutoffOpen
        ? 'bg-emerald-500/20 text-emerald-300'
        : 'bg-rose-500/20 text-rose-300',
    },
    {
      id: 'kitchen1',
      label: 'Kitchen 1',
      icon: ChefHat,
      badge: `${summary.kitchen1.totalBoxes} boxes`,
      badgeTone: 'bg-indigo-500/20 text-indigo-300',
    },
    {
      id: 'kitchen2',
      label: 'Kitchen 2',
      icon: ChefHat,
      badge: `${summary.kitchen2.totalBoxes} boxes`,
      badgeTone: 'bg-amber-500/20 text-amber-300',
    },
    {
      id: 'impact',
      label: 'Client Value & ROI',
      icon: TrendingUp,
    },
  ];

  const handleSelect = (id: ActiveTab) => {
    onSelectTab(id);
    onCloseMobile();
  };

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/60 backdrop-blur-xs lg:hidden"
          onClick={onCloseMobile}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col bg-slate-950 text-slate-100 transition-transform duration-200 lg:static lg:translate-x-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand Header */}
        <div className="flex items-center justify-between border-b border-slate-800/80 px-5 py-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-lg shadow-emerald-950/50">
              <UtensilsCrossed className="h-5 w-5" />
            </div>
            <div>
              <p className="font-display text-sm font-bold tracking-tight text-white">
                Annapoorna Tiffin
              </p>
              <p className="text-[11px] font-medium text-slate-400">
                Mysuru Smart Lunch Ops
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onCloseMobile}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white lg:hidden"
            aria-label="Close navigation menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 space-y-1.5 overflow-y-auto px-3 py-5">
          <p className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            Operations
          </p>
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                  active
                    ? 'bg-emerald-600 text-white shadow-sm shadow-emerald-950/40'
                    : 'text-slate-300 hover:bg-slate-900 hover:text-white'
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon
                    className={`h-4 w-4 ${active ? 'text-white' : 'text-slate-400'}`}
                  />
                  {item.label}
                </span>
                {item.badge !== undefined && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                      active
                        ? 'bg-white/20 text-white'
                        : item.badgeTone || 'bg-slate-800 text-slate-300'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Bottom Cutoff Widget & Reset Button */}
        <div className="space-y-3 border-t border-slate-800/80 p-4">
          <div className="rounded-xl border border-slate-800 bg-slate-900/90 p-3.5">
            <div className="flex items-center justify-between text-xs">
              <span className="flex items-center gap-1.5 font-semibold text-slate-300">
                <Clock className="h-3.5 w-3.5 text-emerald-400" />
                IST Clock
              </span>
              <span
                className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                  isCutoffOpen
                    ? 'bg-emerald-500/15 text-emerald-400'
                    : 'bg-rose-500/15 text-rose-400'
                }`}
              >
                {isCutoffOpen ? 'Before 10 AM' : 'Past Cutoff'}
              </span>
            </div>
            <p className="mt-1.5 font-mono text-base font-bold text-white">
              {istTimeLabel} IST
            </p>
            <p className="mt-1 text-[11px] text-slate-400">
              Strict daily cutoff: <strong className="text-slate-200">10:00 AM IST</strong>
            </p>
          </div>

          <button
            type="button"
            onClick={onResetSample}
            disabled={isResetting}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-700/80 bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-200 transition hover:bg-slate-800 disabled:opacity-50"
          >
            <RotateCcw className={`h-3.5 w-3.5 ${isResetting ? 'animate-spin' : ''}`} />
            {isResetting ? 'Resetting Sample Data...' : 'Reset to Brief 3 Sample Data'}
          </button>
        </div>
      </aside>
    </>
  );
}
