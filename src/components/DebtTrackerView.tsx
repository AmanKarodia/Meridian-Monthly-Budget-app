import { FormEvent, useEffect, useMemo, useState } from 'react';
import { Download, Trash2 } from 'lucide-react';
import { DebtPayment, DebtTrackerState } from '../types/budget';
import { formatCurrency, getCurrencyDecimals, getCurrencySymbol } from '../utils/currencyGeo';

interface DebtTrackerViewProps {
  currencyCode: string;
}

const DEBT_STORAGE_KEY = 'meridian_debt_tracker_v1';
const LEGACY_DEBT_STORAGE_KEY = 'custom_debt_tracker_zar_v1';

function loadDebtState(): DebtTrackerState {
  try {
    const raw =
      localStorage.getItem(DEBT_STORAGE_KEY) ||
      localStorage.getItem(LEGACY_DEBT_STORAGE_KEY);
    if (!raw) return { initialDebt: 0, payments: [] };
    const parsed = JSON.parse(raw);
    if (
      parsed &&
      typeof parsed.initialDebt === 'number' &&
      Array.isArray(parsed.payments)
    ) {
      return parsed;
    }
  } catch {
    // Ignore parse errors
  }
  return { initialDebt: 0, payments: [] };
}

export function DebtTrackerView({ currencyCode }: DebtTrackerViewProps) {
  const [state, setState] = useState<DebtTrackerState>(() => loadDebtState());
  const [initialInput, setInitialInput] = useState<string>(() =>
    state.initialDebt > 0 ? String(state.initialDebt) : ''
  );
  const [payDate, setPayDate] = useState<string>(() =>
    new Date().toISOString().slice(0, 10)
  );
  const [payAmount, setPayAmount] = useState<string>('');
  const [payNote, setPayNote] = useState<string>('');
  const [formError, setFormError] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const symbol = getCurrencySymbol(currencyCode);
  const stepValue = getCurrencyDecimals(currencyCode) === 0 ? '1' : '0.01';

  useEffect(() => {
    try {
      localStorage.setItem(DEBT_STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors
    }
  }, [state]);

  const summary = useMemo(() => {
    const totalPaid = state.payments.reduce((sum, p) => sum + p.amount, 0);
    const remaining = Math.max(0, state.initialDebt - totalPaid);
    const pct =
      state.initialDebt > 0
        ? Math.min(100, (totalPaid / state.initialDebt) * 100)
        : 0;

    let runningBalance = state.initialDebt;
    let runningPaid = 0;

    const ledgerRows = state.payments.map((payment) => {
      const prevDebt = runningBalance;
      runningBalance = Math.max(0, runningBalance - payment.amount);
      runningPaid += payment.amount;
      const rowPct =
        state.initialDebt > 0
          ? Math.min(100, (runningPaid / state.initialDebt) * 100)
          : 0;

      return {
        ...payment,
        prevDebt,
        remainingDebt: runningBalance,
        rowPct,
      };
    });

    return { totalPaid, remaining, pct, ledgerRows };
  }, [state]);

  function handleSaveInitialDebt(e: FormEvent) {
    e.preventDefault();
    const val = parseFloat(initialInput);
    if (Number.isNaN(val) || val < 0) {
      setFormError('Please enter a valid starting debt amount.');
      return;
    }
    setFormError(null);
    setState((prev) => ({ ...prev, initialDebt: val }));
  }

  function handleAddPayment(e: FormEvent) {
    e.preventDefault();
    if (state.initialDebt <= 0) {
      setFormError('Please set your Starting Debt first.');
      return;
    }
    const amount = parseFloat(payAmount);
    if (Number.isNaN(amount) || amount <= 0) {
      setFormError('Please enter a valid payment amount greater than zero.');
      return;
    }
    setFormError(null);

    const nextPayment: DebtPayment = {
      id: Date.now(),
      date: payDate || new Date().toISOString().slice(0, 10),
      amount,
      note: payNote.trim(),
    };

    setState((prev) => ({
      ...prev,
      payments: [...prev.payments, nextPayment],
    }));
    setPayAmount('');
    setPayNote('');
  }

  function handleDeletePayment(id: number) {
    setState((prev) => ({
      ...prev,
      payments: prev.payments.filter((p) => p.id !== id),
    }));
  }

  function handleResetAll() {
    setState({ initialDebt: 0, payments: [] });
    setInitialInput('');
    setPayAmount('');
    setPayNote('');
    setFormError(null);
    setConfirmReset(false);
  }

  function handleExportDebtCsv() {
    const header = [
      'Date',
      'Note',
      `Previous Debt (${currencyCode})`,
      `Paid (${currencyCode})`,
      `Remaining (${currencyCode})`,
      '% Done',
    ];
    const rows = summary.ledgerRows.map((row) => [
      row.date,
      `"${(row.note || '-').replace(/"/g, '""')}"`,
      row.prevDebt.toFixed(2),
      row.amount.toFixed(2),
      row.remainingDebt.toFixed(2),
      `${row.rowPct.toFixed(1)}%`,
    ]);
    const csv = [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `debt-payoff-report-${currencyCode}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  const radius = 70;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (summary.pct / 100) * circumference;

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* 4 Summary Cards */}
      <section
        aria-label="Debt payoff summary"
        className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4"
      >
        <div className="bg-white border border-slate-200 rounded-xl p-3.5 sm:p-4">
          <div className="text-xs font-medium text-slate-500">Starting Debt (x)</div>
          <div className="font-mono text-lg sm:text-2xl font-bold text-slate-900 tabular-nums mt-1 truncate">
            {formatCurrency(state.initialDebt, currencyCode)}
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-3.5 sm:p-4">
          <div className="text-xs font-medium text-slate-500">Total Paid (Sum of y)</div>
          <div className="font-mono text-lg sm:text-2xl font-bold text-emerald-700 tabular-nums mt-1 truncate">
            {formatCurrency(summary.totalPaid, currencyCode)}
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-3.5 sm:p-4">
          <div className="text-xs font-medium text-slate-500">Remaining Debt (x - y)</div>
          <div className="font-mono text-lg sm:text-2xl font-bold text-blue-600 tabular-nums mt-1 truncate">
            {formatCurrency(summary.remaining, currencyCode)}
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-3.5 sm:p-4">
          <div className="text-xs font-medium text-slate-500">Percentage Done</div>
          <div className="font-mono text-lg sm:text-2xl font-bold text-slate-900 tabular-nums mt-1">
            {summary.pct.toFixed(1)}%
          </div>
        </div>
      </section>

      {/* Main 2-Column Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Controls */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-5">
          <h2 className="font-display text-base font-bold text-slate-900 mb-3">
            1. Set Starting Debt ({currencyCode})
          </h2>
          <form onSubmit={handleSaveInitialDebt} className="flex items-center gap-2.5">
            <div className="relative flex-1">
              <span
                className="absolute left-3 top-1/2 -translate-y-1/2 font-mono text-sm text-slate-500 pointer-events-none"
                aria-hidden="true"
              >
                {symbol}
              </span>
              <input
                type="number"
                step={stepValue}
                min="0"
                value={initialInput}
                onChange={(e) => setInitialInput(e.target.value)}
                placeholder={`Enter starting debt in ${currencyCode}`}
                aria-label={`Starting debt in ${currencyCode}`}
                className="w-full h-11 sm:h-10 pl-10 pr-3 text-sm font-mono tabular-nums text-slate-900 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
              />
            </div>
            <button
              type="submit"
              className="h-11 sm:h-10 px-4 text-sm font-medium rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition-colors whitespace-nowrap shrink-0"
            >
              Save
            </button>
          </form>

          <hr className="border-slate-200 my-5" />

          <h2 className="font-display text-base font-bold text-slate-900 mb-3">
            2. Log a Payment
          </h2>
          <form onSubmit={handleAddPayment} className="space-y-3.5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="debt-pay-date"
                  className="block text-xs font-medium text-slate-600 mb-1"
                >
                  Date
                </label>
                <input
                  id="debt-pay-date"
                  type="date"
                  value={payDate}
                  onChange={(e) => setPayDate(e.target.value)}
                  className="w-full h-11 sm:h-10 px-3 text-sm text-slate-900 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                />
              </div>

              <div>
                <label
                  htmlFor="debt-pay-amount"
                  className="block text-xs font-medium text-slate-600 mb-1"
                >
                  Amount Paid (y) in {currencyCode}
                </label>
                <div className="relative">
                  <span
                    className="absolute left-3 top-1/2 -translate-y-1/2 font-mono text-sm text-slate-500 pointer-events-none"
                    aria-hidden="true"
                  >
                    {symbol}
                  </span>
                  <input
                    id="debt-pay-amount"
                    type="number"
                    step={stepValue}
                    min="0.01"
                    value={payAmount}
                    onChange={(e) => setPayAmount(e.target.value)}
                    placeholder="e.g. 500.00"
                    className="w-full h-11 sm:h-10 pl-10 pr-3 text-sm font-mono tabular-nums text-slate-900 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                  />
                </div>
              </div>
            </div>

            <div>
              <label
                htmlFor="debt-pay-note"
                className="block text-xs font-medium text-slate-600 mb-1"
              >
                Note (optional)
              </label>
              <input
                id="debt-pay-note"
                type="text"
                value={payNote}
                onChange={(e) => setPayNote(e.target.value)}
                placeholder="e.g. Monthly payment"
                className="w-full h-11 sm:h-10 px-3 text-sm text-slate-900 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
              />
            </div>

            {formError && (
              <p className="text-xs font-medium text-red-600" role="alert">
                {formError}
              </p>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <button
                type="submit"
                className="h-11 sm:h-10 px-4 text-sm font-medium rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition-colors whitespace-nowrap"
              >
                Add Payment
              </button>

              {!confirmReset ? (
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="h-11 sm:h-10 px-3.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-red-50 hover:text-red-700 rounded-lg transition-colors whitespace-nowrap"
                >
                  Reset All
                </button>
              ) : (
                <div className="inline-flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleResetAll}
                    className="h-11 sm:h-10 px-3.5 text-xs font-medium text-white bg-red-600 hover:bg-red-700 rounded-lg transition-colors whitespace-nowrap"
                  >
                    Confirm Reset
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="h-11 sm:h-10 px-3 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-lg transition-colors whitespace-nowrap"
                  >
                    Cancel
                  </button>
                </div>
              )}
            </div>
          </form>
        </div>

        {/* Donut Progress Ring */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between">
          <div>
            <h2 className="font-display text-base font-bold text-slate-900">
              Payoff Progress
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Cumulative payments toward starting debt balance
            </p>
          </div>

          <div className="flex flex-col items-center justify-center my-auto py-4">
            <div className="relative w-44 h-44 flex items-center justify-center">
              <svg
                viewBox="0 0 180 180"
                className="w-full h-full -rotate-90"
                role="img"
                aria-label={`Debt payoff progress ${summary.pct.toFixed(1)}%`}
              >
                <circle
                  cx="90"
                  cy="90"
                  r={radius}
                  fill="none"
                  stroke="#E2E8F0"
                  strokeWidth="18"
                />
                <circle
                  cx="90"
                  cy="90"
                  r={radius}
                  fill="none"
                  stroke="#10B981"
                  strokeWidth="18"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={dashOffset}
                  className="transition-all duration-300"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="font-mono text-2xl font-bold text-slate-900 tabular-nums">
                  {summary.pct.toFixed(1)}%
                </span>
                <span className="text-xs text-slate-500">Paid Off</span>
              </div>
            </div>

            <div className="w-full mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-600 font-mono tabular-nums">
              <span>Paid: {formatCurrency(summary.totalPaid, currencyCode)}</span>
              <span>Left: {formatCurrency(summary.remaining, currencyCode)}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Payment History Ledger */}
      <section className="bg-white border border-slate-200 rounded-xl p-5">
        <div className="flex items-center justify-between gap-3 mb-4">
          <div>
            <h2 className="font-display text-base font-bold text-slate-900">
              Payment History
            </h2>
            <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
              {summary.ledgerRows.length}{' '}
              {summary.ledgerRows.length === 1 ? 'payment' : 'payments'} recorded
            </p>
          </div>

          {summary.ledgerRows.length > 0 && (
            <button
              type="button"
              onClick={handleExportDebtCsv}
              className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Export CSV</span>
            </button>
          )}
        </div>

        {summary.ledgerRows.length === 0 ? (
          <div className="border border-dashed border-slate-200 rounded-lg py-10 px-4 text-center">
            <p className="text-sm font-medium text-slate-800">
              No debt payments logged yet.
            </p>
            <p className="text-xs text-slate-500 mt-1">
              Set your starting debt above and log your first payment to track your running
              balance.
            </p>
          </div>
        ) : (
          <>
            {/* Mobile Tap Cards */}
            <div className="md:hidden divide-y divide-slate-100">
              {summary.ledgerRows.map((row) => (
                <div key={row.id} className="py-3 flex items-center justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="font-medium text-sm text-slate-900 truncate">
                      {row.note || 'Debt Payment'}
                    </div>
                    <div className="text-xs text-slate-500 mt-0.5 font-mono tabular-nums">
                      {row.date} · Left {formatCurrency(row.remainingDebt, currencyCode)} (
                      {row.rowPct.toFixed(1)}%)
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <span className="font-mono text-sm font-semibold text-emerald-700 tabular-nums whitespace-nowrap">
                      -{formatCurrency(row.amount, currencyCode)}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleDeletePayment(row.id)}
                      aria-label={`Delete payment ${row.note || row.date}`}
                      className="min-h-[44px] min-w-[44px] -mr-2 flex items-center justify-center text-slate-400 hover:text-red-600 rounded-lg"
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[600px]">
                <thead>
                  <tr className="border-b border-slate-200 text-xs font-semibold text-slate-500">
                    <th className="py-2.5 pr-3">Date</th>
                    <th className="py-2.5 px-3">Note</th>
                    <th className="py-2.5 px-3 text-right">Previous Debt (x)</th>
                    <th className="py-2.5 px-3 text-right">Paid (y)</th>
                    <th className="py-2.5 px-3 text-right">Remaining (x - y)</th>
                    <th className="py-2.5 px-3 text-right">% Done</th>
                    <th className="py-2.5 pl-2 text-right w-12">
                      <span className="sr-only">Delete</span>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {summary.ledgerRows.map((row) => (
                    <tr key={row.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-2.5 pr-3 font-mono text-xs text-slate-600 tabular-nums whitespace-nowrap">
                        {row.date}
                      </td>
                      <td className="py-2.5 px-3 font-medium text-slate-900">
                        {row.note || '-'}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-700">
                        {formatCurrency(row.prevDebt, currencyCode)}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono font-semibold text-emerald-700 tabular-nums whitespace-nowrap">
                        -{formatCurrency(row.amount, currencyCode)}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono font-semibold text-slate-900 tabular-nums whitespace-nowrap">
                        {formatCurrency(row.remainingDebt, currencyCode)}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono text-slate-600 tabular-nums">
                        {row.rowPct.toFixed(1)}%
                      </td>
                      <td className="py-2.5 pl-2 text-right">
                        <button
                          type="button"
                          onClick={() => handleDeletePayment(row.id)}
                          aria-label={`Delete payment ${row.note || row.date}`}
                          className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors"
                        >
                          <Trash2 className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </section>
    </div>
  );
}
