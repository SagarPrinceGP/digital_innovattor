import { useCallback, useEffect, useState } from 'react';
import { Loader2, AlertTriangle, CheckCircle2 } from 'lucide-react';
import {
  calculateDashboardSummary,
  evaluateCutoffIST,
  getISTComponents,
  type DashboardSummary,
  type LunchOrder,
  type OrderInput,
} from '../shared/tiffinLogic';
import {
  deleteOrder,
  fetchOrders,
  resetSampleData,
  submitOrder,
  type CreateOrderResult,
  type StorageBackend,
} from './services/orderService';
import { Sidebar, type ActiveTab } from './components/Sidebar';
import { HeaderBar } from './components/HeaderBar';
import { ManagerDashboard } from './components/ManagerDashboard';
import { OrderForm } from './components/OrderForm';
import { KitchenDashboard } from './components/KitchenDashboard';
import { ClientValueView } from './components/ClientValueView';

export function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('manager');
  const [mobileOpen, setMobileOpen] = useState(false);

  const [orders, setOrders] = useState<LunchOrder[]>([]);
  const [summary, setSummary] = useState<DashboardSummary>(() => calculateDashboardSummary([]));
  const [backend, setBackend] = useState<StorageBackend>('browser-storage');

  const [loading, setLoading] = useState(true);
  const [isResetting, setIsResetting] = useState(false);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const [now, setNow] = useState<Date>(() => new Date());

  useEffect(() => {
    const timer = window.setInterval(() => {
      setNow(new Date());
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const showToast = useCallback((message: string) => {
    setToastMsg(message);
    window.setTimeout(() => {
      setToastMsg((prev) => (prev === message ? null : prev));
    }, 3500);
  }, []);

  const loadData = useCallback(async () => {
    setLoading(true);
    setErrorBanner(null);
    try {
      const res = await fetchOrders();
      setOrders(res.orders);
      setSummary(res.summary);
      setBackend(res.backend);
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Failed to load orders.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handlePlaceOrder = async (input: OrderInput): Promise<CreateOrderResult> => {
    const result = await submitOrder(input);
    setOrders(result.orders);
    setSummary(result.summary);
    setBackend(result.backend);
    showToast(
      result.order.status === 'ACCEPTED'
        ? `Order ${result.order.id} accepted & assigned to ${
            result.order.assignedKitchen === 'KITCHEN_1' ? 'Kitchen 1' : 'Kitchen 2'
          }`
        : `Order ${result.order.id} rejected (after 10:00 AM IST cutoff)`
    );
    return result;
  };

  const handleResetSample = async () => {
    setIsResetting(true);
    setErrorBanner(null);
    try {
      const res = await resetSampleData();
      setOrders(res.orders);
      setSummary(res.summary);
      setBackend(res.backend);
      showToast('Reset to exact Brief 3 sample dataset (3 accepted, 1 rejected, 105 boxes).');
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Failed to reset sample data.');
    } finally {
      setIsResetting(false);
    }
  };

  const handleDeleteOrder = async (orderId: string) => {
    setErrorBanner(null);
    try {
      const res = await deleteOrder(orderId);
      setOrders(res.orders);
      setSummary(res.summary);
      setBackend(res.backend);
      showToast(`Order ${orderId} removed.`);
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Failed to delete order.');
    }
  };

  const ist = getISTComponents(now);
  const liveCutoff = evaluateCutoffIST(now);

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900">
      <Sidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        summary={summary}
        isCutoffOpen={liveCutoff.accepted}
        istTimeLabel={ist.istTimeFormatted}
        onResetSample={handleResetSample}
        isResetting={isResetting}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <HeaderBar
          activeTab={activeTab}
          onOpenMobile={() => setMobileOpen(true)}
          onNewOrder={() => setActiveTab('order')}
          istTimeLabel={ist.istTimeFormatted}
          istDateLabel={ist.istDate}
          isCutoffOpen={liveCutoff.accepted}
          backend={backend}
        />

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          {toastMsg && (
            <div className="mb-5 flex items-center gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-900 shadow-xs">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
              <span>{toastMsg}</span>
            </div>
          )}

          {errorBanner && (
            <div className="mb-5 flex items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-900">
              <span className="flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 text-rose-600" />
                {errorBanner}
              </span>
              <button
                type="button"
                onClick={loadData}
                className="rounded-lg bg-rose-600 px-3 py-1 text-white hover:bg-rose-700"
              >
                Retry
              </button>
            </div>
          )}

          {loading ? (
            <div className="flex flex-col items-center justify-center py-24 text-slate-500">
              <Loader2 className="h-8 w-8 animate-spin text-emerald-600" />
              <p className="mt-3 text-sm font-medium">
                Loading Annapoorna lunch orders & kitchen counts...
              </p>
            </div>
          ) : (
            <>
              {activeTab === 'manager' && (
                <ManagerDashboard
                  orders={orders}
                  summary={summary}
                  onDeleteOrder={handleDeleteOrder}
                />
              )}

              {activeTab === 'order' && (
                <OrderForm
                  onSubmitOrder={handlePlaceOrder}
                  onNavigate={setActiveTab}
                />
              )}

              {activeTab === 'kitchen1' && (
                <KitchenDashboard
                  kitchen={summary.kitchen1}
                  otherKitchen={summary.kitchen2}
                  summary={summary}
                  onSwitchKitchen={setActiveTab}
                />
              )}

              {activeTab === 'kitchen2' && (
                <KitchenDashboard
                  kitchen={summary.kitchen2}
                  otherKitchen={summary.kitchen1}
                  summary={summary}
                  onSwitchKitchen={setActiveTab}
                />
              )}

              {activeTab === 'impact' && <ClientValueView />}
            </>
          )}
        </main>
      </div>
    </div>
  );
}

export default App;
