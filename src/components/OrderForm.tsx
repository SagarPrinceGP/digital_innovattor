import React, { useState } from 'react';
import {
  CheckCircle2,
  XCircle,
  Clock,
  Building2,
  User,
  Phone,
  Calendar,
  Minus,
  Plus,
  AlertTriangle,
  ArrowRight,
  Send,
} from 'lucide-react';
import {
  createISTDate,
  evaluateCutoffIST,
  getISTComponents,
  type LunchOrder,
  type OrderInput,
} from '../../shared/tiffinLogic';
import type { CreateOrderResult } from '../services/orderService';
import type { ActiveTab } from './Sidebar';

interface OrderFormProps {
  onSubmitOrder: (input: OrderInput) => Promise<CreateOrderResult>;
  onNavigate: (tab: ActiveTab) => void;
}

export function OrderForm({ onSubmitOrder, onNavigate }: OrderFormProps) {
  const initialIST = getISTComponents(new Date());

  const [officeName, setOfficeName] = useState('');
  const [contactPerson, setContactPerson] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [vegQuantity, setVegQuantity] = useState<number>(10);
  const [nonVegQuantity, setNonVegQuantity] = useState<number>(0);
  const [orderDate, setOrderDate] = useState<string>(initialIST.istDate);
  const [timeMode, setTimeMode] = useState<'live' | 'custom'>('live');
  const [customTime, setCustomTime] = useState<string>('09:15');

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [lastResult, setLastResult] = useState<CreateOrderResult | null>(null);

  const previewTimestamp =
    timeMode === 'live'
      ? new Date()
      : createISTDate(orderDate || initialIST.istDate, customTime || '09:15');
  const previewCutoff = evaluateCutoffIST(previewTimestamp);
  const totalBoxes = Math.max(0, vegQuantity) + Math.max(0, nonVegQuantity);

  const handleStep = (
    setter: React.Dispatch<React.SetStateAction<number>>,
    current: number,
    delta: number
  ) => {
    setter(Math.max(0, current + delta));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);

    try {
      const submittedAt =
        timeMode === 'live'
          ? new Date()
          : createISTDate(orderDate, customTime);

      const result = await onSubmitOrder({
        officeName,
        contactPerson,
        phoneNumber,
        vegQuantity,
        nonVegQuantity,
        orderDate,
        submittedAt,
      });

      setLastResult(result);
      if (result.order.status === 'ACCEPTED') {
        setOfficeName('');
        setContactPerson('');
        setPhoneNumber('');
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to place order.');
    } finally {
      setSubmitting(false);
    }
  };

  const formatKitchenName = (order: LunchOrder) =>
    order.assignedKitchen === 'KITCHEN_1' ? 'Kitchen 1' : 'Kitchen 2';

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      {/* Cutoff Banner */}
      <div
        className={`flex flex-col justify-between gap-4 rounded-2xl border p-5 sm:flex-row sm:items-center ${
          previewCutoff.accepted
            ? 'border-emerald-200 bg-emerald-50/70 text-emerald-950'
            : 'border-rose-200 bg-rose-50/70 text-rose-950'
        }`}
      >
        <div className="flex items-start gap-3.5">
          <div
            className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
              previewCutoff.accepted
                ? 'bg-emerald-600 text-white'
                : 'bg-rose-600 text-white'
            }`}
          >
            <Clock className="h-5 w-5" />
          </div>
          <div>
            <h2 className="font-display text-sm font-bold sm:text-base">
              {previewCutoff.accepted
                ? 'Ordering Window Open — Before 10:00 AM IST Cutoff'
                : '10:00 AM IST Cutoff Reached — Orders Will Be Automatically Rejected'}
            </h2>
            <p className="mt-1 text-xs opacity-90 sm:text-sm">
              Submission evaluates at{' '}
              <strong className="font-semibold">{previewCutoff.istTimeFormatted} IST</strong> on{' '}
              <strong>{orderDate}</strong>. Strict rule: orders before{' '}
              <strong>10:00 AM IST</strong> are accepted; orders at or after{' '}
              <strong>10:00 AM IST</strong> are automatically rejected.
            </p>
          </div>
        </div>
      </div>

      {/* Submission Result Feedback */}
      {lastResult && (
        <div
          className={`rounded-2xl border p-5 shadow-xs ${
            lastResult.order.status === 'ACCEPTED'
              ? 'border-emerald-300 bg-white'
              : 'border-rose-300 bg-white'
          }`}
        >
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
            <div className="flex items-start gap-3.5">
              {lastResult.order.status === 'ACCEPTED' ? (
                <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-emerald-600" />
              ) : (
                <XCircle className="mt-0.5 h-6 w-6 shrink-0 text-rose-600" />
              )}
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-display text-base font-bold text-slate-900">
                    {lastResult.order.status === 'ACCEPTED'
                      ? `Order Confirmed — ${lastResult.order.id}`
                      : `Order Rejected — ${lastResult.order.id}`}
                  </h3>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                      lastResult.order.status === 'ACCEPTED'
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-rose-100 text-rose-800'
                    }`}
                  >
                    {lastResult.order.status}
                  </span>
                </div>
                <p className="mt-1 text-sm text-slate-600">{lastResult.cutoff.message}</p>
                <div className="mt-3 flex flex-wrap gap-3 text-xs text-slate-700">
                  <span className="rounded-lg bg-slate-100 px-2.5 py-1 font-medium">
                    Office: <strong>{lastResult.order.officeName}</strong>
                  </span>
                  <span className="rounded-lg bg-slate-100 px-2.5 py-1 font-medium">
                    Veg: <strong>{lastResult.order.vegQuantity}</strong> | Non-Veg:{' '}
                    <strong>{lastResult.order.nonVegQuantity}</strong> | Total:{' '}
                    <strong>{lastResult.order.totalBoxes}</strong>
                  </span>
                  {lastResult.order.assignedKitchen ? (
                    <span className="rounded-lg bg-indigo-50 px-2.5 py-1 font-semibold text-indigo-800">
                      Assigned to: {formatKitchenName(lastResult.order)}
                    </span>
                  ) : (
                    <span className="rounded-lg bg-rose-50 px-2.5 py-1 font-semibold text-rose-800">
                      Excluded from kitchen counts
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="flex shrink-0 gap-2">
              {lastResult.order.assignedKitchen === 'KITCHEN_1' && (
                <button
                  type="button"
                  onClick={() => onNavigate('kitchen1')}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
                >
                  View Kitchen 1 <ArrowRight className="h-3.5 w-3.5" />
                </button>
              )}
              {lastResult.order.assignedKitchen === 'KITCHEN_2' && (
                <button
                  type="button"
                  onClick={() => onNavigate('kitchen2')}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-amber-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-amber-700"
                >
                  View Kitchen 2 <ArrowRight className="h-3.5 w-3.5" />
                </button>
              )}
              <button
                type="button"
                onClick={() => onNavigate('manager')}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Manager Dashboard
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Validation Error Alert */}
      {errorMsg && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-2xl border border-rose-300 bg-rose-50 p-4 text-sm text-rose-900"
        >
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
          <div>
            <p className="font-semibold">Unable to process order</p>
            <p className="mt-0.5 text-xs text-rose-800">{errorMsg}</p>
          </div>
        </div>
      )}

      {/* Order Form Card */}
      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-1 gap-6 lg:grid-cols-3"
      >
        <div className="space-y-5 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs lg:col-span-2">
          <h3 className="font-display text-base font-bold text-slate-900">
            1. Office & Contact Details
          </h3>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label
                htmlFor="officeName"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600"
              >
                Office Name *
              </label>
              <div className="relative">
                <Building2 className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                <input
                  id="officeName"
                  type="text"
                  required
                  value={officeName}
                  onChange={(e) => setOfficeName(e.target.value)}
                  placeholder="e.g., Infosys Mysuru Campus Block B"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/50 py-2.5 pl-10 pr-4 text-sm text-slate-900 outline-none transition focus:border-emerald-500 focus:bg-white focus:ring-2 focus:ring-emerald-500/20"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="contactPerson"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600"
              >
                Contact Person *
              </label>
              <div className="relative">
                <User className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                <input
                  id="contactPerson"
                  type="text"
                  required
                  value={contactPerson}
                  onChange={(e) => setContactPerson(e.target.value)}
                  placeholder="e.g., Priya Nair"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/50 py-2.5 pl-10 pr-4 text-sm text-slate-900 outline-none transition focus:border-emerald-500 focus:bg-white focus:ring-2 focus:ring-emerald-500/20"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="phoneNumber"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600"
              >
                Phone Number *
              </label>
              <div className="relative">
                <Phone className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                <input
                  id="phoneNumber"
                  type="tel"
                  required
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  placeholder="+91 98450 11223"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/50 py-2.5 pl-10 pr-4 text-sm text-slate-900 outline-none transition focus:border-emerald-500 focus:bg-white focus:ring-2 focus:ring-emerald-500/20"
                />
              </div>
            </div>
          </div>

          <hr className="border-slate-100" />

          <h3 className="font-display text-base font-bold text-slate-900">
            2. Lunch Box Quantities
          </h3>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {/* Veg Counter */}
            <div className="rounded-xl border border-emerald-200/80 bg-emerald-50/40 p-4">
              <label
                htmlFor="vegQuantity"
                className="block text-xs font-bold uppercase tracking-wider text-emerald-900"
              >
                Veg Lunch Boxes
              </label>
              <p className="mt-0.5 text-[11px] text-emerald-700">
                Standard Mysuru Veg Tiffin
              </p>
              <div className="mt-3 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleStep(setVegQuantity, vegQuantity, -5)}
                  className="flex h-9 w-9 items-center justify-center rounded-lg border border-emerald-200 bg-white text-emerald-700 hover:bg-emerald-100"
                  aria-label="Decrease veg quantity by 5"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <input
                  id="vegQuantity"
                  type="number"
                  min={0}
                  step={1}
                  value={vegQuantity}
                  onChange={(e) => setVegQuantity(Math.max(0, Number(e.target.value) || 0))}
                  className="w-full rounded-lg border border-emerald-200 bg-white py-1.5 text-center text-base font-bold text-slate-900 outline-none focus:border-emerald-500"
                />
                <button
                  type="button"
                  onClick={() => handleStep(setVegQuantity, vegQuantity, 5)}
                  className="flex h-9 w-9 items-center justify-center rounded-lg border border-emerald-200 bg-white text-emerald-700 hover:bg-emerald-100"
                  aria-label="Increase veg quantity by 5"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Non-Veg Counter */}
            <div className="rounded-xl border border-amber-200/80 bg-amber-50/40 p-4">
              <label
                htmlFor="nonVegQuantity"
                className="block text-xs font-bold uppercase tracking-wider text-amber-900"
              >
                Non-Veg Lunch Boxes
              </label>
              <p className="mt-0.5 text-[11px] text-amber-700">
                Mysuru Special Non-Veg Tiffin
              </p>
              <div className="mt-3 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleStep(setNonVegQuantity, nonVegQuantity, -5)}
                  className="flex h-9 w-9 items-center justify-center rounded-lg border border-amber-200 bg-white text-amber-700 hover:bg-amber-100"
                  aria-label="Decrease non-veg quantity by 5"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <input
                  id="nonVegQuantity"
                  type="number"
                  min={0}
                  step={1}
                  value={nonVegQuantity}
                  onChange={(e) => setNonVegQuantity(Math.max(0, Number(e.target.value) || 0))}
                  className="w-full rounded-lg border border-amber-200 bg-white py-1.5 text-center text-base font-bold text-slate-900 outline-none focus:border-amber-500"
                />
                <button
                  type="button"
                  onClick={() => handleStep(setNonVegQuantity, nonVegQuantity, 5)}
                  className="flex h-9 w-9 items-center justify-center rounded-lg border border-amber-200 bg-white text-amber-700 hover:bg-amber-100"
                  aria-label="Increase non-veg quantity by 5"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>

          <hr className="border-slate-100" />

          <h3 className="font-display text-base font-bold text-slate-900">
            3. Order Date & IST Submission Time
          </h3>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="orderDate"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600"
              >
                Order Date (IST)
              </label>
              <div className="relative">
                <Calendar className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                <input
                  id="orderDate"
                  type="date"
                  required
                  value={orderDate}
                  onChange={(e) => setOrderDate(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/50 py-2.5 pl-10 pr-4 text-sm text-slate-900 outline-none focus:border-emerald-500 focus:bg-white"
                />
              </div>
            </div>

            <div>
              <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600">
                Submission Time Source
              </span>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setTimeMode('live')}
                  className={`rounded-xl border px-3 py-2.5 text-xs font-semibold transition ${
                    timeMode === 'live'
                      ? 'border-emerald-500 bg-emerald-50 text-emerald-800'
                      : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  Live IST Clock
                </button>
                <button
                  type="button"
                  onClick={() => setTimeMode('custom')}
                  className={`rounded-xl border px-3 py-2.5 text-xs font-semibold transition ${
                    timeMode === 'custom'
                      ? 'border-indigo-500 bg-indigo-50 text-indigo-800'
                      : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  Custom Time (Demo)
                </button>
              </div>
            </div>
          </div>

          {timeMode === 'custom' && (
            <div className="rounded-xl border border-indigo-200 bg-indigo-50/50 p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <label
                    htmlFor="customTime"
                    className="block text-xs font-bold text-indigo-950"
                  >
                    Simulated Submission Time (IST)
                  </label>
                  <p className="text-[11px] text-indigo-700">
                    Test before, exactly at, or after 10:00 AM IST cutoff
                  </p>
                </div>
                <input
                  id="customTime"
                  type="time"
                  value={customTime}
                  onChange={(e) => setCustomTime(e.target.value)}
                  className="rounded-lg border border-indigo-300 bg-white px-3 py-1.5 text-sm font-bold text-slate-900 outline-none"
                />
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                {[
                  { label: '08:45 AM (Accept)', value: '08:45' },
                  { label: '09:59 AM (Edge Accept)', value: '09:59' },
                  { label: '10:00 AM (Exact Reject)', value: '10:00' },
                  { label: '10:15 AM (Late Reject)', value: '10:15' },
                ].map((preset) => (
                  <button
                    key={preset.value}
                    type="button"
                    onClick={() => setCustomTime(preset.value)}
                    className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                      customTime === preset.value
                        ? 'bg-indigo-600 text-white'
                        : 'bg-white text-indigo-800 ring-1 ring-indigo-200 hover:bg-indigo-100'
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Summary Card */}
        <div className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
          <div>
            <h3 className="font-display text-base font-bold text-slate-900">
              Order Summary
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              Verified automatically against the 10:00 AM IST rule
            </p>

            <dl className="mt-5 space-y-3 border-t border-slate-100 pt-4 text-sm">
              <div className="flex justify-between">
                <dt className="text-slate-500">Veg Boxes</dt>
                <dd className="font-semibold text-emerald-700">{vegQuantity}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">Non-Veg Boxes</dt>
                <dd className="font-semibold text-amber-700">{nonVegQuantity}</dd>
              </div>
              <div className="flex justify-between border-t border-slate-100 pt-3 text-base">
                <dt className="font-bold text-slate-900">Total Lunch Boxes</dt>
                <dd className="font-extrabold text-slate-900">{totalBoxes}</dd>
              </div>
              <div className="flex justify-between text-xs">
                <dt className="text-slate-500">Eval Time (IST)</dt>
                <dd className="font-semibold text-slate-800">
                  {previewCutoff.istTimeFormatted} IST
                </dd>
              </div>
              <div className="flex justify-between text-xs">
                <dt className="text-slate-500">Cutoff Outcome</dt>
                <dd
                  className={`font-bold ${
                    previewCutoff.accepted ? 'text-emerald-600' : 'text-rose-600'
                  }`}
                >
                  {previewCutoff.accepted ? 'Will Be Accepted' : 'Will Be Rejected'}
                </dd>
              </div>
            </dl>
          </div>

          <div className="mt-6 space-y-3">
            <button
              type="submit"
              disabled={submitting}
              className={`flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-bold text-white shadow-sm transition disabled:opacity-60 ${
                previewCutoff.accepted
                  ? 'bg-emerald-600 hover:bg-emerald-700'
                  : 'bg-rose-600 hover:bg-rose-700'
              }`}
            >
              <Send className="h-4 w-4" />
              {submitting
                ? 'Validating & Saving...'
                : previewCutoff.accepted
                ? 'Submit Office Order'
                : 'Submit Order (Log as Late Rejection)'}
            </button>
            <p className="text-center text-[11px] text-slate-500">
              Accepted orders are auto-balanced between Kitchen 1 & Kitchen 2.
            </p>
          </div>
        </div>
      </form>
    </div>
  );
}
