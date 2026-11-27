export type BudgetGroup = 'needs' | 'wants' | 'savings';

export interface BudgetCategory {
  id: string;
  name: string;
  group: BudgetGroup;
  planned: number;
}

export type EntryType = 'expense' | 'income';

export interface BudgetEntry {
  id: string;
  date: string;
  description: string;
  amount: number;
  type: EntryType;
  categoryId?: string;
}

export interface MonthBudget {
  monthKey: string; // YYYY-MM
  baseIncome: number;
  categories: BudgetCategory[];
  entries: BudgetEntry[];
}

export type DetectionSource = 'gps' | 'ip' | 'timezone' | 'manual';

export interface LocationCurrencyState {
  currencyCode: string;
  countryCode: string;
  countryName: string;
  city?: string;
  region?: string;
  detectionSource: DetectionSource;
  timezone: string;
}

export interface DebtPayment {
  id: number;
  date: string;
  amount: number;
  note: string;
}

export interface DebtTrackerState {
  initialDebt: number;
  payments: DebtPayment[];
}
