import { BudgetCategory, MonthBudget } from '../types/budget';

export const DEFAULT_CATEGORIES: BudgetCategory[] = [
  { id: 'cat-housing', name: 'Housing & Rent', group: 'needs', planned: 0 },
  { id: 'cat-groceries', name: 'Groceries', group: 'needs', planned: 0 },
  { id: 'cat-utilities', name: 'Utilities & Internet', group: 'needs', planned: 0 },
  { id: 'cat-transport', name: 'Transport & Fuel', group: 'needs', planned: 0 },
  { id: 'cat-dining', name: 'Dining & Entertainment', group: 'wants', planned: 0 },
  { id: 'cat-personal', name: 'Personal & Shopping', group: 'wants', planned: 0 },
  { id: 'cat-savings', name: 'Savings & Investments', group: 'savings', planned: 0 },
  { id: 'cat-debt', name: 'Debt Payoff', group: 'savings', planned: 0 },
];

export function getCurrentMonthKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  return `${y}-${m}`;
}

export function shiftMonthKey(monthKey: string, deltaMonths: number): string {
  const [y, m] = monthKey.split('-').map(Number);
  const d = new Date(y, m - 1 + deltaMonths, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

export function formatMonthLabel(monthKey: string): string {
  const [y, m] = monthKey.split('-').map(Number);
  const d = new Date(y, m - 1, 1);
  return d.toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
}

export function createEmptyMonthBudget(monthKey: string): MonthBudget {
  return {
    monthKey,
    baseIncome: 0,
    categories: DEFAULT_CATEGORIES.map((c) => ({ ...c })),
    entries: [],
  };
}

const CURRENCY_SCALE: Record<string, number> = {
  USD: 1,
  EUR: 0.92,
  GBP: 0.79,
  CAD: 1.38,
  AUD: 1.52,
  NZD: 1.66,
  CHF: 0.88,
  SGD: 1.34,
  ZAR: 18,
  BWP: 13.5,
  NAD: 18,
  INR: 84,
  JPY: 150,
  KRW: 1380,
  CNY: 7.2,
  HKD: 7.8,
  AED: 3.67,
  SAR: 3.75,
  NGN: 1600,
  KES: 130,
  GHS: 15.5,
  EGP: 49,
  MAD: 10,
  BRL: 5.7,
  MXN: 20,
  ARS: 980,
  CLP: 950,
  COP: 4300,
  PEN: 3.75,
  PLN: 4.0,
  SEK: 10.7,
  NOK: 11.0,
  DKK: 6.9,
  THB: 34,
  MYR: 4.4,
  IDR: 15800,
  PHP: 58,
  VND: 25000,
  TRY: 34,
  ILS: 3.7,
};

function roundFriendly(value: number, scale: number): number {
  if (scale >= 500) return Math.round(value / 1000) * 1000;
  if (scale >= 50) return Math.round(value / 100) * 100;
  if (scale >= 10) return Math.round(value / 50) * 50;
  return Math.round(value / 10) * 10;
}

export function createSampleMonthBudget(monthKey: string, currencyCode: string): MonthBudget {
  const scale = CURRENCY_SCALE[currencyCode.toUpperCase()] ?? 1;
  const r = (usd: number) => roundFriendly(usd * scale, scale);
  const datePrefix = monthKey;

  return {
    monthKey,
    baseIncome: r(4800),
    categories: [
      { id: 'cat-housing', name: 'Housing & Rent', group: 'needs', planned: r(1450) },
      { id: 'cat-groceries', name: 'Groceries', group: 'needs', planned: r(520) },
      { id: 'cat-utilities', name: 'Utilities & Internet', group: 'needs', planned: r(210) },
      { id: 'cat-transport', name: 'Transport & Fuel', group: 'needs', planned: r(260) },
      { id: 'cat-dining', name: 'Dining & Entertainment', group: 'wants', planned: r(340) },
      { id: 'cat-personal', name: 'Personal & Shopping', group: 'wants', planned: r(240) },
      { id: 'cat-savings', name: 'Savings & Investments', group: 'savings', planned: r(650) },
      { id: 'cat-debt', name: 'Debt Payoff', group: 'savings', planned: r(350) },
    ],
    entries: [
      {
        id: 'sample-1',
        date: `${datePrefix}-01`,
        description: 'Monthly Rent Payment',
        amount: r(1450),
        type: 'expense',
        categoryId: 'cat-housing',
      },
      {
        id: 'sample-2',
        date: `${datePrefix}-03`,
        description: 'Weekly Supermarket Run',
        amount: r(185),
        type: 'expense',
        categoryId: 'cat-groceries',
      },
      {
        id: 'sample-3',
        date: `${datePrefix}-05`,
        description: 'Electricity, Water & Fiber',
        amount: r(195),
        type: 'expense',
        categoryId: 'cat-utilities',
      },
      {
        id: 'sample-4',
        date: `${datePrefix}-08`,
        description: 'Fuel & Transit Pass',
        amount: r(140),
        type: 'expense',
        categoryId: 'cat-transport',
      },
      {
        id: 'sample-5',
        date: `${datePrefix}-10`,
        description: 'Freelance Design Retainer',
        amount: r(450),
        type: 'income',
      },
      {
        id: 'sample-6',
        date: `${datePrefix}-12`,
        description: 'Weekend Dinner & Cinema',
        amount: r(160),
        type: 'expense',
        categoryId: 'cat-dining',
      },
      {
        id: 'sample-7',
        date: `${datePrefix}-15`,
        description: 'Automated Savings Transfer',
        amount: r(650),
        type: 'expense',
        categoryId: 'cat-savings',
      },
      {
        id: 'sample-8',
        date: `${datePrefix}-18`,
        description: 'Extra Debt Principal Payment',
        amount: r(350),
        type: 'expense',
        categoryId: 'cat-debt',
      },
    ],
  };
}
