import { useMemo, useState } from 'react';
import { Download, Search, Trash2 } from 'lucide-react';
import { BudgetCategory, BudgetEntry } from '../types/budget';
import { formatCurrency } from '../utils/currencyGeo';

interface TransactionLedgerProps {
  entries: BudgetEntry[];
  categories: BudgetCategory[];
  currencyCode: string;
  onDeleteEntry: (id: string) => void;
  onLoadSample: () => void;
  onExportCsv: () => void;
  onFocusLog?: () => void;
}

export function TransactionLedger({
  entries,
  categories,
  currencyCode,
  onDeleteEntry,
  onLoadSample,
  onExportCsv,
  onFocusLog,
}: TransactionLedgerProps) {
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | 'expense' | 'income'>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');

  const categoryMap = useMemo(() => {
    const map: Record<string, BudgetCategory> = {};
    for (const c of categories) {
      map[c.id] = c;
    }
    return map;
  }, [categories]);

  const sortedAndFiltered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...entries]
      .sort((a, b) => b.date.localeCompare(a.date))
      .filter((entry) => {
        if (typeFilter !== 'all' && entry.type !== typeFilter) return false;
        if (categoryFilter !== 'all' && entry.categoryId !== categoryFilter) return false;
        if (!q) return true;
        const catName = entry.categoryId
          ? categoryMap[entry.categoryId]?.name.toLowerCase() || ''
          : 'extra income';
        return (
          entry.description.toLowerCase().includes(q) ||
          catName.includes(q) ||
          entry.date.includes(q)
        );
      });
  }, [entries, typeFilter, categoryFilter, search, categoryMap]);

  return (
    <section
      id="ledger"
      className="bg-white border border-slate-200 rounded-xl p-5"
    >
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3 mb-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-base font-bold text-slate-900">
              Monthly Transaction Ledger
            </h2>
            <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
              {entries.length} {entries.length === 1 ? 'entry' : 'entries'} recorded this month
            </p>
          </div>

          {entries.length > 0 && (
            <button
              type="button"
              onClick={onExportCsv}
              className="lg:hidden inline-flex items-center gap-1.5 min-h-[40px] px-3 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Export CSV</span>
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative flex-1 sm:flex-initial">
            <Search
              className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search notes or categories..."
              aria-label="Search monthly transactions"
              className="h-10 pl-9 pr-3 text-sm text-slate-900 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 w-full sm:w-56"
            />
          </div>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            aria-label="Filter by category"
            className="h-10 px-3 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
          >
            <option value="all">All Categories</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>

          <div
            role="group"
            aria-label="Filter by entry type"
            className="inline-flex items-center p-0.5 bg-slate-100 rounded-lg"
          >
            {(['all', 'expense', 'income'] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTypeFilter(t)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  typeFilter === t
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {t === 'all' ? 'All' : t === 'expense' ? 'Expenses' : 'Income'}
              </button>
            ))}
          </div>

          {entries.length > 0 && (
            <button
              type="button"
              onClick={onExportCsv}
              className="hidden lg:inline-flex items-center gap-1.5 h-10 px-3.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Export CSV</span>
            </button>
          )}
        </div>
      </div>

      {entries.length === 0 ? (
        <div className="border border-dashed border-slate-200 rounded-lg py-10 px-4 text-center">
          <p className="text-sm font-medium text-slate-800">
            No transactions logged for this month yet.
          </p>
          <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
            Use the entry form to record expenses or additional income in{' '}
            <span className="font-mono font-medium">{currencyCode}</span>, or load an example
            month to explore the planner.
          </p>
          <div className="mt-4 flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => {
                if (onFocusLog) {
                  onFocusLog();
                } else {
                  document.getElementById('entry-amount')?.focus();
                }
              }}
              className="inline-flex items-center min-h-[44px] px-4 text-xs font-medium rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition-colors"
            >
              Log First Entry
            </button>
            <button
              type="button"
              onClick={onLoadSample}
              className="inline-flex items-center min-h-[44px] px-4 text-xs font-medium rounded-lg bg-slate-100 text-slate-800 hover:bg-slate-200 transition-colors"
            >
              Fill Example Budget
            </button>
          </div>
        </div>
      ) : sortedAndFiltered.length === 0 ? (
        <div className="border border-slate-200 rounded-lg py-8 px-4 text-center">
          <p className="text-sm text-slate-600">No entries match your current filter.</p>
        </div>
      ) : (
        <>
          {/* Mobile Tap List Rows */}
          <div className="md:hidden divide-y divide-slate-100">
            {sortedAndFiltered.map((entry) => {
              const catName =
                entry.type === 'income'
                  ? 'Income'
                  : entry.categoryId
                  ? categoryMap[entry.categoryId]?.name || 'Uncategorized'
                  : 'Uncategorized';

              return (
                <div
                  key={entry.id}
                  className="py-3 flex items-center justify-between gap-3 min-h-[56px]"
                >
                  <div className="min-w-0 flex-1">
                    <div className="font-medium text-sm text-slate-900 truncate">
                      {entry.description}
                    </div>
                    <div className="text-xs text-slate-500 mt-0.5 truncate">
                      {catName} · <span className="font-mono tabular-nums">{entry.date}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <span
                      className={`font-mono text-sm font-semibold tabular-nums whitespace-nowrap ${
                        entry.type === 'income' ? 'text-emerald-700' : 'text-slate-900'
                      }`}
                    >
                      {entry.type === 'income' ? '+' : '-'}
                      {formatCurrency(entry.amount, currencyCode)}
                    </span>
                    <button
                      type="button"
                      onClick={() => onDeleteEntry(entry.id)}
                      aria-label={`Delete ${entry.description}`}
                      className="min-h-[44px] min-w-[44px] -mr-2 flex items-center justify-center text-slate-400 hover:text-red-600 rounded-lg"
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Desktop Table */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[580px]">
              <thead>
                <tr className="border-b border-slate-200 text-xs font-semibold text-slate-500">
                  <th className="py-2.5 pr-3">Date</th>
                  <th className="py-2.5 px-3">Description</th>
                  <th className="py-2.5 px-3">Category</th>
                  <th className="py-2.5 px-3">Type</th>
                  <th className="py-2.5 px-3 text-right">Amount ({currencyCode})</th>
                  <th className="py-2.5 pl-2 text-right w-12">
                    <span className="sr-only">Delete</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {sortedAndFiltered.map((entry) => {
                  const catName =
                    entry.type === 'income'
                      ? 'Income'
                      : entry.categoryId
                      ? categoryMap[entry.categoryId]?.name || 'Uncategorized'
                      : 'Uncategorized';

                  return (
                    <tr key={entry.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-2.5 pr-3 font-mono text-xs text-slate-600 tabular-nums whitespace-nowrap">
                        {entry.date}
                      </td>
                      <td className="py-2.5 px-3 font-medium text-slate-900">
                        {entry.description}
                      </td>
                      <td className="py-2.5 px-3 text-slate-600">{catName}</td>
                      <td className="py-2.5 px-3 text-xs font-medium">
                        <span
                          className={
                            entry.type === 'income' ? 'text-emerald-700' : 'text-slate-600'
                          }
                        >
                          {entry.type === 'income' ? 'Income' : 'Expense'}
                        </span>
                      </td>
                      <td
                        className={`py-2.5 px-3 text-right font-mono font-semibold tabular-nums whitespace-nowrap ${
                          entry.type === 'income' ? 'text-emerald-700' : 'text-slate-900'
                        }`}
                      >
                        {entry.type === 'income' ? '+' : '-'}
                        {formatCurrency(entry.amount, currencyCode)}
                      </td>
                      <td className="py-2.5 pl-2 text-right">
                        <button
                          type="button"
                          onClick={() => onDeleteEntry(entry.id)}
                          aria-label={`Delete ${entry.description}`}
                          className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors"
                        >
                          <Trash2 className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      )}
    </section>
  );
}
