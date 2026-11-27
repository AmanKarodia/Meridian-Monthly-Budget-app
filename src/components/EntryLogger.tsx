import { FormEvent, useEffect, useState } from 'react';
import { BudgetCategory, EntryType } from '../types/budget';
import { formatCurrency, getCurrencyDecimals, getCurrencySymbol } from '../utils/currencyGeo';

interface EntryLoggerProps {
  baseIncome: number;
  extraIncome: number;
  categories: BudgetCategory[];
  currencyCode: string;
  monthKey: string;
  onSaveBaseIncome: (amount: number) => void;
  onAddEntry: (entry: {
    date: string;
    description: string;
    amount: number;
    type: EntryType;
    categoryId?: string;
  }) => void;
  onLoadSample: () => void;
  onResetMonth: () => void;
}

function defaultDateForMonth(monthKey: string): string {
  const today = new Date();
  const currentMonthKey = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}`;
  if (monthKey === currentMonthKey) {
    return today.toISOString().slice(0, 10);
  }
  return `${monthKey}-01`;
}

export function EntryLogger({
  baseIncome,
  extraIncome,
  categories,
  currencyCode,
  monthKey,
  onSaveBaseIncome,
  onAddEntry,
  onLoadSample,
  onResetMonth,
}: EntryLoggerProps) {
  const [incomeInput, setIncomeInput] = useState(baseIncome > 0 ? String(baseIncome) : '');
  const [entryType, setEntryType] = useState<EntryType>('expense');
  const [date, setDate] = useState(() => defaultDateForMonth(monthKey));
  const [categoryId, setCategoryId] = useState(categories[0]?.id || '');
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [confirmingReset, setConfirmingReset] = useState(false);

  const symbol = getCurrencySymbol(currencyCode);
  const decimals = getCurrencyDecimals(currencyCode);
  const stepValue = decimals === 0 ? '1' : '0.01';

  useEffect(() => {
    setIncomeInput(baseIncome > 0 ? String(baseIncome) : '');
  }, [baseIncome, monthKey]);

  useEffect(() => {
    setDate(defaultDateForMonth(monthKey));
  }, [monthKey]);

  useEffect(() => {
    if (categories.length > 0 && !categories.some((c) => c.id === categoryId)) {
      setCategoryId(categories[0].id);
    }
  }, [categories, categoryId]);

  function handleIncomeSubmit(e: FormEvent) {
    e.preventDefault();
    const parsed = parseFloat(incomeInput);
    if (incomeInput.trim() === '') {
      onSaveBaseIncome(0);
      setFormError(null);
      return;
    }
    if (Number.isNaN(parsed) || parsed < 0) {
      setFormError('Enter a valid non-negative monthly income.');
      return;
    }
    setFormError(null);
    onSaveBaseIncome(parsed);
  }

  function handleEntrySubmit(e: FormEvent) {
    e.preventDefault();
    const parsed = parseFloat(amount);
    if (Number.isNaN(parsed) || parsed <= 0) {
      setFormError('Enter a valid amount greater than zero.');
      return;
    }
    if (entryType === 'expense' && !categoryId) {
      setFormError('Select a budget category for this expense.');
      return;
    }
    setFormError(null);
    onAddEntry({
      date: date || defaultDateForMonth(monthKey),
      description:
        description.trim() ||
        (entryType === 'expense'
          ? categories.find((c) => c.id === categoryId)?.name || 'Expense'
          : 'Additional Income'),
      amount: parsed,
      type: entryType,
      categoryId: entryType === 'expense' ? categoryId : undefined,
    });
    setAmount('');
    setDescription('');
  }

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between h-full">
      <div>
        <div className="flex items-baseline justify-between gap-2 mb-3">
          <h2 className="font-display text-base font-bold text-slate-900">
            01. Monthly Take-Home Income
          </h2>
          {extraIncome > 0 && (
            <span className="text-xs text-emerald-700 font-mono tabular-nums">
              +{formatCurrency(extraIncome, currencyCode)} logged
            </span>
          )}
        </div>

        <form onSubmit={handleIncomeSubmit} className="flex items-center gap-2.5">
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
              value={incomeInput}
              onChange={(e) => setIncomeInput(e.target.value)}
              placeholder="Enter monthly salary / take-home"
              aria-label={`Monthly take-home income in ${currencyCode}`}
              className="w-full h-10 pl-10 pr-3 text-sm font-mono tabular-nums text-slate-900 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
            />
          </div>
          <button
            type="submit"
            className="h-10 px-4 text-sm font-medium rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition-colors whitespace-nowrap shrink-0"
          >
            Save Income
          </button>
        </form>

        <hr className="border-slate-200 my-5" />

        <div className="flex items-center justify-between gap-3 mb-4">
          <h2 className="font-display text-base font-bold text-slate-900">
            02. Log Entry
          </h2>
          <div
            role="group"
            aria-label="Entry type"
            className="inline-flex items-center p-0.5 bg-slate-100 rounded-lg"
          >
            <button
              type="button"
              onClick={() => setEntryType('expense')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                entryType === 'expense'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Expense
            </button>
            <button
              type="button"
              onClick={() => setEntryType('income')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                entryType === 'income'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Extra Income
            </button>
          </div>
        </div>

        <form onSubmit={handleEntrySubmit} className="space-y-3.5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="entry-date" className="block text-xs font-medium text-slate-600 mb-1">
                Date
              </label>
              <input
                id="entry-date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full h-10 px-3 text-sm text-slate-900 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
              />
            </div>

            {entryType === 'expense' ? (
              <div>
                <label
                  htmlFor="entry-category"
                  className="block text-xs font-medium text-slate-600 mb-1"
                >
                  Category
                </label>
                <select
                  id="entry-category"
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  className="w-full h-10 px-3 text-sm text-slate-900 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                >
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>
            ) : (
              <div>
                <label
                  htmlFor="entry-amount-income"
                  className="block text-xs font-medium text-slate-600 mb-1"
                >
                  Amount ({currencyCode})
                </label>
                <div className="relative">
                  <span
                    className="absolute left-3 top-1/2 -translate-y-1/2 font-mono text-sm text-slate-500 pointer-events-none"
                    aria-hidden="true"
                  >
                    {symbol}
                  </span>
                  <input
                    id="entry-amount-income"
                    type="number"
                    step={stepValue}
                    min="0.01"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="0.00"
                    className="w-full h-10 pl-10 pr-3 text-sm font-mono tabular-nums text-slate-900 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                  />
                </div>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {entryType === 'expense' && (
              <div>
                <label
                  htmlFor="entry-amount"
                  className="block text-xs font-medium text-slate-600 mb-1"
                >
                  Amount ({currencyCode})
                </label>
                <div className="relative">
                  <span
                    className="absolute left-3 top-1/2 -translate-y-1/2 font-mono text-sm text-slate-500 pointer-events-none"
                    aria-hidden="true"
                  >
                    {symbol}
                  </span>
                  <input
                    id="entry-amount"
                    type="number"
                    step={stepValue}
                    min="0.01"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="0.00"
                    className="w-full h-10 pl-10 pr-3 text-sm font-mono tabular-nums text-slate-900 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                  />
                </div>
              </div>
            )}

            <div className={entryType === 'income' ? 'sm:col-span-2' : ''}>
              <label
                htmlFor="entry-description"
                className="block text-xs font-medium text-slate-600 mb-1"
              >
                Note (optional)
              </label>
              <input
                id="entry-description"
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder={
                  entryType === 'expense'
                    ? 'e.g. Weekly groceries'
                    : 'e.g. Freelance invoice or bonus'
                }
                className="w-full h-10 px-3 text-sm text-slate-900 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
              />
            </div>
          </div>

          {formError && (
            <p className="text-xs font-medium text-red-600" role="alert">
              {formError}
            </p>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <button
              type="submit"
              className="h-10 px-4 text-sm font-medium rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition-colors whitespace-nowrap"
            >
              {entryType === 'expense' ? 'Add Expense' : 'Add Income'}
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onLoadSample}
                className="h-10 px-3 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap"
              >
                Fill Example Budget
              </button>

              {!confirmingReset ? (
                <button
                  type="button"
                  onClick={() => setConfirmingReset(true)}
                  className="h-10 px-3 text-xs font-medium text-slate-600 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors whitespace-nowrap"
                >
                  Reset Month
                </button>
              ) : (
                <div className="inline-flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      onResetMonth();
                      setConfirmingReset(false);
                    }}
                    className="h-10 px-3 text-xs font-medium text-white bg-red-600 hover:bg-red-700 rounded-lg transition-colors whitespace-nowrap"
                  >
                    Confirm Reset
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmingReset(false)}
                    className="h-10 px-2.5 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-lg transition-colors whitespace-nowrap"
                  >
                    Cancel
                  </button>
                </div>
              )}
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
