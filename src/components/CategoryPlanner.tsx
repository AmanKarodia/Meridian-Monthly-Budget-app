import { FormEvent, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { BudgetCategory, BudgetGroup } from '../types/budget';
import { formatCurrency, getCurrencyDecimals, getCurrencySymbol } from '../utils/currencyGeo';

interface CategoryPlannerProps {
  categories: BudgetCategory[];
  spentByCategory: Record<string, number>;
  currencyCode: string;
  onUpdatePlanned: (id: string, planned: number) => void;
  onAddCategory: (name: string, group: BudgetGroup, planned: number) => void;
  onDeleteCategory: (id: string) => void;
}

const GROUP_LABELS: Record<BudgetGroup, string> = {
  needs: 'Needs',
  wants: 'Wants',
  savings: 'Savings & Debt',
};

export function CategoryPlanner({
  categories,
  spentByCategory,
  currencyCode,
  onUpdatePlanned,
  onAddCategory,
  onDeleteCategory,
}: CategoryPlannerProps) {
  const [newName, setNewName] = useState('');
  const [newGroup, setNewGroup] = useState<BudgetGroup>('needs');
  const [newPlanned, setNewPlanned] = useState('');
  const [groupFilter, setGroupFilter] = useState<'all' | BudgetGroup>('all');

  const symbol = getCurrencySymbol(currencyCode);
  const stepValue = getCurrencyDecimals(currencyCode) === 0 ? '1' : '0.01';

  const filteredCategories =
    groupFilter === 'all'
      ? categories
      : categories.filter((c) => c.group === groupFilter);

  const totalPlanned = categories.reduce((sum, c) => sum + c.planned, 0);
  const totalSpent = categories.reduce((sum, c) => sum + (spentByCategory[c.id] || 0), 0);

  function handleAddCategory(e: FormEvent) {
    e.preventDefault();
    const trimmed = newName.trim();
    if (!trimmed) return;
    const parsedPlanned = Math.max(0, parseFloat(newPlanned) || 0);
    onAddCategory(trimmed, newGroup, parsedPlanned);
    setNewName('');
    setNewPlanned('');
  }

  return (
    <section
      id="categories"
      className="bg-white border border-slate-200 rounded-xl p-5"
    >
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
        <div>
          <h2 className="font-display text-base font-bold text-slate-900">
            Category Budget Limits
          </h2>
          <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
            Planned {formatCurrency(totalPlanned, currencyCode)} · Actual spent{' '}
            {formatCurrency(totalSpent, currencyCode)}
          </p>
        </div>

        <div
          role="group"
          aria-label="Filter categories by group"
          className="inline-flex items-center p-0.5 bg-slate-100 rounded-lg self-start sm:self-auto"
        >
          {(['all', 'needs', 'wants', 'savings'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setGroupFilter(tab)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                groupFilter === tab
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab === 'all' ? 'All' : GROUP_LABELS[tab]}
            </button>
          ))}
        </div>
      </div>

      {/* Mobile Touch List */}
      <div className="md:hidden divide-y divide-slate-100">
        {filteredCategories.map((cat) => {
          const spent = spentByCategory[cat.id] || 0;
          const remaining = cat.planned - spent;
          const ratio = cat.planned > 0 ? (spent / cat.planned) * 100 : spent > 0 ? 100 : 0;
          const barPct = Math.min(100, Math.max(0, ratio));

          let statusText = 'Unbudgeted';
          let statusClass = 'text-slate-500';
          let barClass = 'bg-slate-400';

          if (cat.planned > 0 || spent > 0) {
            if (spent > cat.planned && cat.planned >= 0) {
              statusText = cat.planned === 0 ? 'Unplanned' : 'Over budget';
              statusClass = 'text-red-600';
              barClass = 'bg-red-600';
            } else if (ratio >= 85) {
              statusText = 'Near limit';
              statusClass = 'text-amber-700';
              barClass = 'bg-amber-500';
            } else {
              statusText = 'On track';
              statusClass = 'text-emerald-700';
              barClass = 'bg-emerald-600';
            }
          }

          return (
            <div key={cat.id} className="py-3.5 space-y-2.5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="font-medium text-sm text-slate-900">{cat.name}</div>
                  <div className="text-xs text-slate-500 mt-0.5">
                    {GROUP_LABELS[cat.group]} · <span className={statusClass}>{statusText}</span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onDeleteCategory(cat.id)}
                  aria-label={`Remove ${cat.name} category`}
                  className="min-h-[44px] min-w-[44px] -mr-2 -mt-2 flex items-center justify-center text-slate-400 hover:text-red-600 rounded-lg"
                >
                  <Trash2 className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>

              <div className="grid grid-cols-3 gap-2 items-center">
                <div>
                  <span className="block text-[11px] text-slate-500 mb-1">Planned</span>
                  <div className="relative">
                    <span
                      className="absolute left-2.5 top-1/2 -translate-y-1/2 text-xs font-mono text-slate-400 pointer-events-none"
                      aria-hidden="true"
                    >
                      {symbol}
                    </span>
                    <input
                      type="number"
                      step={stepValue}
                      min="0"
                      value={cat.planned === 0 ? '' : cat.planned}
                      placeholder="0"
                      aria-label={`Planned budget for ${cat.name}`}
                      onChange={(e) => {
                        const val = parseFloat(e.target.value);
                        onUpdatePlanned(cat.id, Number.isNaN(val) || val < 0 ? 0 : val);
                      }}
                      className="w-full h-11 pl-7 pr-2 text-right font-mono text-sm tabular-nums text-slate-900 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                    />
                  </div>
                </div>

                <div className="text-right">
                  <span className="block text-[11px] text-slate-500 mb-1">Spent</span>
                  <span className="font-mono text-sm font-medium text-slate-700 tabular-nums">
                    {formatCurrency(spent, currencyCode)}
                  </span>
                </div>

                <div className="text-right">
                  <span className="block text-[11px] text-slate-500 mb-1">Left</span>
                  <span
                    className={`font-mono text-sm font-semibold tabular-nums ${
                      remaining < 0 ? 'text-red-600' : 'text-slate-900'
                    }`}
                  >
                    {formatCurrency(remaining, currencyCode)}
                  </span>
                </div>
              </div>

              <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-200 ${barClass}`}
                  style={{ width: `${barPct}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* Desktop Table */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[640px]">
          <thead>
            <tr className="border-b border-slate-200 text-xs font-semibold text-slate-500">
              <th className="py-2.5 pr-3">Category</th>
              <th className="py-2.5 px-3">Group</th>
              <th className="py-2.5 px-3 text-right">Planned ({currencyCode})</th>
              <th className="py-2.5 px-3 text-right">Spent</th>
              <th className="py-2.5 px-3 text-right">Remaining</th>
              <th className="py-2.5 px-3 w-44">Progress</th>
              <th className="py-2.5 pl-2 text-right w-12">
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {filteredCategories.map((cat) => {
              const spent = spentByCategory[cat.id] || 0;
              const remaining = cat.planned - spent;
              const ratio = cat.planned > 0 ? (spent / cat.planned) * 100 : spent > 0 ? 100 : 0;
              const barPct = Math.min(100, Math.max(0, ratio));

              let statusText = 'Unbudgeted';
              let statusClass = 'text-slate-500';
              let barClass = 'bg-slate-400';

              if (cat.planned > 0 || spent > 0) {
                if (spent > cat.planned && cat.planned >= 0) {
                  statusText = cat.planned === 0 ? 'Unplanned' : 'Over budget';
                  statusClass = 'text-red-600';
                  barClass = 'bg-red-600';
                } else if (ratio >= 85) {
                  statusText = 'Near limit';
                  statusClass = 'text-amber-700';
                  barClass = 'bg-amber-500';
                } else {
                  statusText = 'On track';
                  statusClass = 'text-emerald-700';
                  barClass = 'bg-emerald-600';
                }
              }

              return (
                <tr key={cat.id} className="hover:bg-slate-50/70 transition-colors">
                  <td className="py-2.5 pr-3 font-medium text-slate-900">
                    {cat.name}
                  </td>
                  <td className="py-2.5 px-3 text-xs text-slate-500 whitespace-nowrap">
                    {GROUP_LABELS[cat.group]}
                  </td>
                  <td className="py-2.5 px-3 text-right">
                    <div className="inline-flex items-center justify-end relative">
                      <span
                        className="text-xs font-mono text-slate-400 mr-1"
                        aria-hidden="true"
                      >
                        {symbol}
                      </span>
                      <input
                        type="number"
                        step={stepValue}
                        min="0"
                        value={cat.planned === 0 ? '' : cat.planned}
                        placeholder="0"
                        aria-label={`Planned budget for ${cat.name}`}
                        onChange={(e) => {
                          const val = parseFloat(e.target.value);
                          onUpdatePlanned(cat.id, Number.isNaN(val) || val < 0 ? 0 : val);
                        }}
                        className="w-28 h-8 px-2 text-right font-mono text-sm tabular-nums text-slate-900 bg-white border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                      />
                    </div>
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-700">
                    {formatCurrency(spent, currencyCode)}
                  </td>
                  <td
                    className={`py-2.5 px-3 text-right font-mono font-semibold tabular-nums ${
                      remaining < 0 ? 'text-red-600' : 'text-slate-900'
                    }`}
                  >
                    {formatCurrency(remaining, currencyCode)}
                  </td>
                  <td className="py-2.5 px-3">
                    <div className="flex items-center justify-between text-[11px] mb-1">
                      <span className={`font-medium ${statusClass}`}>{statusText}</span>
                      <span className="font-mono text-slate-500 tabular-nums">
                        {cat.planned > 0 ? `${Math.round(ratio)}%` : '—'}
                      </span>
                    </div>
                    <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-200 ${barClass}`}
                        style={{ width: `${barPct}%` }}
                      />
                    </div>
                  </td>
                  <td className="py-2.5 pl-2 text-right">
                    <button
                      type="button"
                      onClick={() => onDeleteCategory(cat.id)}
                      aria-label={`Remove ${cat.name} category`}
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

      {/* Add Category Row */}
      <form
        onSubmit={handleAddCategory}
        className="mt-4 pt-4 border-t border-slate-200 flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5"
      >
        <input
          type="text"
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          placeholder="New category name (e.g. Healthcare)"
          aria-label="New category name"
          className="flex-1 h-10 px-3 text-sm text-slate-900 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
        />
        <select
          value={newGroup}
          onChange={(e) => setNewGroup(e.target.value as BudgetGroup)}
          aria-label="New category group"
          className="h-10 px-3 text-sm text-slate-800 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
        >
          <option value="needs">Needs (50%)</option>
          <option value="wants">Wants (30%)</option>
          <option value="savings">Savings & Debt (20%)</option>
        </select>
        <div className="relative sm:w-36">
          <span
            className="absolute left-3 top-1/2 -translate-y-1/2 font-mono text-xs text-slate-500 pointer-events-none"
            aria-hidden="true"
          >
            {symbol}
          </span>
          <input
            type="number"
            step={stepValue}
            min="0"
            value={newPlanned}
            onChange={(e) => setNewPlanned(e.target.value)}
            placeholder="Limit"
            aria-label="New category monthly limit"
            className="w-full h-10 pl-9 pr-3 text-sm font-mono tabular-nums text-slate-900 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
          />
        </div>
        <button
          type="submit"
          disabled={!newName.trim()}
          className="inline-flex items-center justify-center gap-1.5 h-10 px-4 text-sm font-medium rounded-lg bg-slate-900 text-white hover:bg-slate-800 disabled:bg-slate-200 disabled:text-slate-500 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>Add Category</span>
        </button>
      </form>
    </section>
  );
}
