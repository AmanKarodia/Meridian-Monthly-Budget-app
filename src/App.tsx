import { useEffect, useMemo, useState } from 'react';
import {
  BudgetCategory,
  BudgetEntry,
  BudgetGroup,
  EntryType,
  LocationCurrencyState,
  MonthBudget,
} from './types/budget';
import {
  createEmptyMonthBudget,
  createSampleMonthBudget,
  getCurrentMonthKey,
  shiftMonthKey,
} from './data/defaultBudget';
import {
  COUNTRY_TO_CURRENCY,
  detectGpsLocation,
  detectIpLocation,
  detectLocalFallbackLocation,
  formatCurrency,
  getCountryName,
  getCurrencyOptions,
} from './utils/currencyGeo';
import { TopBar, ActivePage } from './components/TopBar';
import { LocationCurrencyBar } from './components/LocationCurrencyBar';
import { EntryLogger } from './components/EntryLogger';
import { BudgetDonutChart } from './components/BudgetDonutChart';
import { CategoryPlanner } from './components/CategoryPlanner';
import { RuleBreakdownCard } from './components/RuleBreakdownCard';
import { TransactionLedger } from './components/TransactionLedger';
import { DebtTrackerView } from './components/DebtTrackerView';
import { MobileBottomNav, MobileTab } from './components/MobileBottomNav';
import { OfflineIndicator } from './components/OfflineIndicator';

const BUDGET_STORAGE_KEY = 'meridian_monthly_budgets_v1';
const CURRENCY_OVERRIDE_KEY = 'meridian_currency_override_v1';

function loadSavedBudgets(): Record<string, MonthBudget> {
  try {
    const raw = localStorage.getItem(BUDGET_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function loadSavedCurrencyOverride(): string | null {
  try {
    return localStorage.getItem(CURRENCY_OVERRIDE_KEY);
  } catch {
    return null;
  }
}

export default function App() {
  const [activePage, setActivePage] = useState<ActivePage>('budget');
  const [mobileTab, setMobileTab] = useState<MobileTab>('overview');
  const [monthKey, setMonthKey] = useState<string>(() => getCurrentMonthKey());
  const [budgetsByMonth, setBudgetsByMonth] = useState<Record<string, MonthBudget>>(() =>
    loadSavedBudgets()
  );

  const [locationState, setLocationState] = useState<LocationCurrencyState>(() => {
    const fallback = detectLocalFallbackLocation();
    const override = loadSavedCurrencyOverride();
    if (override) {
      return {
        ...fallback,
        currencyCode: override,
        detectionSource: 'manual',
      };
    }
    return fallback;
  });

  const [isDetectingIp, setIsDetectingIp] = useState(false);
  const [isDetectingGps, setIsDetectingGps] = useState(false);
  const [gpsFeedback, setGpsFeedback] = useState<string | null>(null);

  // Persist budgets to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(BUDGET_STORAGE_KEY, JSON.stringify(budgetsByMonth));
    } catch {
      // Ignore quota errors
    }
  }, [budgetsByMonth]);

  // Automatic location-based currency detection on mount (IP + granted GPS)
  useEffect(() => {
    let cancelled = false;
    const savedOverride = loadSavedCurrencyOverride();
    if (savedOverride) return;

    async function runAutoDetection() {
      setIsDetectingIp(true);
      const ipLoc = await detectIpLocation();
      if (!cancelled && ipLoc && !loadSavedCurrencyOverride()) {
        setLocationState(ipLoc);
      }
      if (!cancelled) {
        setIsDetectingIp(false);
      }

      // If browser geolocation permission is already granted, refine with exact GPS
      if ('permissions' in navigator && 'geolocation' in navigator) {
        try {
          const perm = await navigator.permissions.query({ name: 'geolocation' });
          if (perm.state === 'granted') {
            const gpsLoc = await detectGpsLocation();
            if (!cancelled && !loadSavedCurrencyOverride()) {
              setLocationState(gpsLoc);
            }
          }
        } catch {
          // Permissions API or GPS unavailable; keep IP/timezone detection
        }
      }
    }

    runAutoDetection();
    return () => {
      cancelled = true;
    };
  }, []);

  const currentBudget: MonthBudget = useMemo(() => {
    return budgetsByMonth[monthKey] || createEmptyMonthBudget(monthKey);
  }, [budgetsByMonth, monthKey]);

  const currencyOptions = useMemo(
    () => getCurrencyOptions(locationState.currencyCode),
    [locationState.currencyCode]
  );

  function updateCurrentBudget(updater: (prev: MonthBudget) => MonthBudget) {
    setBudgetsByMonth((prev) => {
      const existing = prev[monthKey] || createEmptyMonthBudget(monthKey);
      return {
        ...prev,
        [monthKey]: updater(existing),
      };
    });
  }

  function handleSaveBaseIncome(amount: number) {
    updateCurrentBudget((prev) => ({
      ...prev,
      baseIncome: amount,
    }));
  }

  function handleAddEntry(entry: {
    date: string;
    description: string;
    amount: number;
    type: EntryType;
    categoryId?: string;
  }) {
    const newEntry: BudgetEntry = {
      id: `entry-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      ...entry,
    };
    updateCurrentBudget((prev) => ({
      ...prev,
      entries: [newEntry, ...prev.entries],
    }));
  }

  function handleDeleteEntry(id: string) {
    updateCurrentBudget((prev) => ({
      ...prev,
      entries: prev.entries.filter((e) => e.id !== id),
    }));
  }

  function handleUpdatePlanned(id: string, planned: number) {
    updateCurrentBudget((prev) => ({
      ...prev,
      categories: prev.categories.map((cat) =>
        cat.id === id ? { ...cat, planned } : cat
      ),
    }));
  }

  function handleAddCategory(name: string, group: BudgetGroup, planned: number) {
    const newCategory: BudgetCategory = {
      id: `cat-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name,
      group,
      planned,
    };
    updateCurrentBudget((prev) => ({
      ...prev,
      categories: [...prev.categories, newCategory],
    }));
  }

  function handleDeleteCategory(id: string) {
    updateCurrentBudget((prev) => ({
      ...prev,
      categories: prev.categories.filter((c) => c.id !== id),
      entries: prev.entries.map((e) =>
        e.categoryId === id ? { ...e, categoryId: undefined } : e
      ),
    }));
  }

  function handleLoadSample() {
    setBudgetsByMonth((prev) => ({
      ...prev,
      [monthKey]: createSampleMonthBudget(monthKey, locationState.currencyCode),
    }));
  }

  function handleResetMonth() {
    setBudgetsByMonth((prev) => ({
      ...prev,
      [monthKey]: createEmptyMonthBudget(monthKey),
    }));
  }

  function handleSelectCurrency(code: string) {
    const upper = code.toUpperCase();
    try {
      localStorage.setItem(CURRENCY_OVERRIDE_KEY, upper);
    } catch {
      // Ignore storage errors
    }
    setGpsFeedback(null);
    setLocationState((prev) => ({
      ...prev,
      currencyCode: upper,
      detectionSource: 'manual',
    }));
  }

  async function handleResetAutoDetect() {
    try {
      localStorage.removeItem(CURRENCY_OVERRIDE_KEY);
    } catch {
      // Ignore storage errors
    }
    setGpsFeedback(null);
    const fallback = detectLocalFallbackLocation();
    setLocationState(fallback);
    setIsDetectingIp(true);
    const ipLoc = await detectIpLocation();
    if (ipLoc) {
      setLocationState(ipLoc);
    }
    setIsDetectingIp(false);
  }

  async function handleDetectGps() {
    setGpsFeedback(null);
    setIsDetectingGps(true);
    try {
      localStorage.removeItem(CURRENCY_OVERRIDE_KEY);
      const gpsLoc = await detectGpsLocation();
      setLocationState(gpsLoc);
    } catch (err) {
      const geoErr = err as GeolocationPositionError | Error;
      if ('code' in geoErr && geoErr.code === 1) {
        setGpsFeedback(
          'Location permission was denied. Using your network/timezone currency instead.'
        );
      } else {
        setGpsFeedback(
          geoErr.message || 'Unable to pinpoint GPS location right now. Using fallback detection.'
        );
      }
      // Ensure fallback country currency stays accurate
      const fallback = detectLocalFallbackLocation();
      setLocationState((prev) => ({
        ...prev,
        currencyCode: COUNTRY_TO_CURRENCY[prev.countryCode] || fallback.currencyCode,
        countryName: getCountryName(prev.countryCode || fallback.countryCode),
      }));
    } finally {
      setIsDetectingGps(false);
    }
  }

  function handleExportCsv() {
    const categoryLookup: Record<string, string> = {};
    for (const c of currentBudget.categories) {
      categoryLookup[c.id] = c.name;
    }

    const header = ['Date', 'Type', 'Category', 'Description', `Amount (${locationState.currencyCode})`];
    const rows = currentBudget.entries.map((e) => [
      e.date,
      e.type,
      e.type === 'income' ? 'Income' : e.categoryId ? categoryLookup[e.categoryId] || 'Uncategorized' : 'Uncategorized',
      `"${e.description.replace(/"/g, '""')}"`,
      e.type === 'income' ? e.amount.toFixed(2) : (-e.amount).toFixed(2),
    ]);

    const csvContent = [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `budget-${monthKey}-${locationState.currencyCode}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  // Computed financial aggregates
  const metrics = useMemo(() => {
    let extraIncome = 0;
    let totalSpent = 0;
    const spentByCategory: Record<string, number> = {};

    for (const entry of currentBudget.entries) {
      if (entry.type === 'income') {
        extraIncome += entry.amount;
      } else {
        totalSpent += entry.amount;
        if (entry.categoryId) {
          spentByCategory[entry.categoryId] =
            (spentByCategory[entry.categoryId] || 0) + entry.amount;
        }
      }
    }

    const totalIncome = currentBudget.baseIncome + extraIncome;
    const totalPlanned = currentBudget.categories.reduce((s, c) => s + c.planned, 0);
    const remainingCash = totalIncome - totalSpent;
    const unallocatedBudget = totalIncome - totalPlanned;

    let needsPlanned = 0;
    let wantsPlanned = 0;
    let savingsPlanned = 0;
    let needsSpent = 0;
    let wantsSpent = 0;
    let savingsSpent = 0;

    for (const cat of currentBudget.categories) {
      const catSpent = spentByCategory[cat.id] || 0;
      if (cat.group === 'needs') {
        needsPlanned += cat.planned;
        needsSpent += catSpent;
      } else if (cat.group === 'wants') {
        wantsPlanned += cat.planned;
        wantsSpent += catSpent;
      } else {
        savingsPlanned += cat.planned;
        savingsSpent += catSpent;
      }
    }

    return {
      extraIncome,
      totalIncome,
      totalPlanned,
      totalSpent,
      remainingCash,
      unallocatedBudget,
      spentByCategory,
      needsPlanned,
      wantsPlanned,
      savingsPlanned,
      needsSpent,
      wantsSpent,
      savingsSpent,
    };
  }, [currentBudget]);

  const currencyCode = locationState.currencyCode;
  const spentPctOfIncome =
    metrics.totalIncome > 0 ? (metrics.totalSpent / metrics.totalIncome) * 100 : 0;

  function handleSelectDesktopPage(page: ActivePage, sectionId?: string) {
    setActivePage(page);
    if (page === 'debt') {
      setMobileTab('debt');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (sectionId === 'categories') {
      setMobileTab('budget');
    } else if (sectionId === 'ledger') {
      setMobileTab('ledger');
    } else {
      setMobileTab('overview');
    }
    if (sectionId) {
      window.setTimeout(() => {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
      }, 20);
    }
  }

  function handleSelectMobileTab(tab: MobileTab) {
    setMobileTab(tab);
    setActivePage(tab === 'debt' ? 'debt' : 'budget');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F6F9] text-slate-900 pb-20 md:pb-0">
      <TopBar
        activePage={activePage}
        onSelectPage={handleSelectDesktopPage}
        onExportCsv={handleExportCsv}
        hasEntries={currentBudget.entries.length > 0}
      />

      <main className="flex-1 w-full max-w-[1200px] mx-auto px-4 sm:px-6 py-4 sm:py-6 space-y-4 sm:space-y-5">
        <LocationCurrencyBar
          activePage={activePage}
          locationState={locationState}
          currencyOptions={currencyOptions}
          isDetectingIp={isDetectingIp}
          isDetectingGps={isDetectingGps}
          gpsFeedback={gpsFeedback}
          monthKey={monthKey}
          onShiftMonth={(delta) => setMonthKey((m) => shiftMonthKey(m, delta))}
          onSelectCurrency={handleSelectCurrency}
          onDetectGps={handleDetectGps}
          onResetAutoDetect={handleResetAutoDetect}
        />

        {activePage === 'debt' ? (
          <DebtTrackerView currencyCode={currencyCode} />
        ) : (
          <>
            {/* Summary KPI Strip (Overview tab on mobile, always visible on desktop) */}
            <section
              id="overview"
              aria-label="Monthly budget summary"
              className={`${
                mobileTab === 'overview' ? 'grid' : 'hidden md:grid'
              } grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4`}
            >
              <div className="bg-white border border-slate-200 rounded-xl p-3.5 sm:p-4">
                <div className="text-xs font-medium text-slate-500">Total Monthly Income</div>
                <div className="font-mono text-lg sm:text-2xl font-bold text-slate-900 tabular-nums mt-1 truncate">
                  {formatCurrency(metrics.totalIncome, currencyCode)}
                </div>
                <div className="text-[11px] sm:text-xs text-slate-500 mt-1 tabular-nums truncate">
                  Base {formatCurrency(currentBudget.baseIncome, currencyCode)} · Extra{' '}
                  {formatCurrency(metrics.extraIncome, currencyCode)}
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-xl p-3.5 sm:p-4">
                <div className="text-xs font-medium text-slate-500">Actual Outflow</div>
                <div className="font-mono text-lg sm:text-2xl font-bold text-blue-600 tabular-nums mt-1 truncate">
                  {formatCurrency(metrics.totalSpent, currencyCode)}
                </div>
                <div className="text-[11px] sm:text-xs text-slate-500 mt-1 tabular-nums truncate">
                  {metrics.totalIncome > 0
                    ? `${spentPctOfIncome.toFixed(1)}% of income spent`
                    : `Planned ${formatCurrency(metrics.totalPlanned, currencyCode)}`}
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-xl p-3.5 sm:p-4">
                <div className="text-xs font-medium text-slate-500">Remaining Cash</div>
                <div
                  className={`font-mono text-lg sm:text-2xl font-bold tabular-nums mt-1 truncate ${
                    metrics.remainingCash < 0 ? 'text-red-600' : 'text-emerald-700'
                  }`}
                >
                  {formatCurrency(metrics.remainingCash, currencyCode)}
                </div>
                <div
                  className={`text-[11px] sm:text-xs font-medium mt-1 ${
                    metrics.remainingCash < 0 ? 'text-red-600' : 'text-emerald-700'
                  }`}
                >
                  {metrics.remainingCash < 0 ? 'Monthly deficit' : 'Surplus available'}
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-xl p-3.5 sm:p-4">
                <div className="text-xs font-medium text-slate-500">Left to Allocate</div>
                <div
                  className={`font-mono text-lg sm:text-2xl font-bold tabular-nums mt-1 truncate ${
                    metrics.unallocatedBudget < 0 ? 'text-amber-700' : 'text-slate-900'
                  }`}
                >
                  {formatCurrency(metrics.unallocatedBudget, currencyCode)}
                </div>
                <div className="text-[11px] sm:text-xs text-slate-500 mt-1 tabular-nums truncate">
                  {metrics.unallocatedBudget < 0
                    ? 'Over-allocated vs income'
                    : 'Unassigned across categories'}
                </div>
              </div>
            </section>

            {/* Main 2-Column Workspace */}
            <div
              className={`${
                mobileTab === 'log' || mobileTab === 'overview' ? 'grid' : 'hidden md:grid'
              } grid-cols-1 lg:grid-cols-12 gap-5 items-stretch`}
            >
              <div className={`${mobileTab === 'log' ? 'block' : 'hidden md:block'} lg:col-span-7`}>
                <EntryLogger
                  baseIncome={currentBudget.baseIncome}
                  extraIncome={metrics.extraIncome}
                  categories={currentBudget.categories}
                  currencyCode={currencyCode}
                  monthKey={monthKey}
                  onSaveBaseIncome={handleSaveBaseIncome}
                  onAddEntry={handleAddEntry}
                  onLoadSample={handleLoadSample}
                  onResetMonth={handleResetMonth}
                />
              </div>
              <div
                className={`${mobileTab === 'overview' ? 'block' : 'hidden md:block'} lg:col-span-5`}
              >
                <BudgetDonutChart
                  totalIncome={metrics.totalIncome}
                  needsSpent={metrics.needsSpent}
                  wantsSpent={metrics.wantsSpent}
                  savingsSpent={metrics.savingsSpent}
                  currencyCode={currencyCode}
                />
              </div>
            </div>

            <div className={mobileTab === 'budget' ? 'block' : 'hidden md:block'}>
              <CategoryPlanner
                categories={currentBudget.categories}
                spentByCategory={metrics.spentByCategory}
                currencyCode={currencyCode}
                onUpdatePlanned={handleUpdatePlanned}
                onAddCategory={handleAddCategory}
                onDeleteCategory={handleDeleteCategory}
              />
            </div>

            <div className={mobileTab === 'overview' ? 'block' : 'hidden md:block'}>
              <RuleBreakdownCard
                totalIncome={metrics.totalIncome}
                needsPlanned={metrics.needsPlanned}
                wantsPlanned={metrics.wantsPlanned}
                savingsPlanned={metrics.savingsPlanned}
                needsSpent={metrics.needsSpent}
                wantsSpent={metrics.wantsSpent}
                savingsSpent={metrics.savingsSpent}
                currencyCode={currencyCode}
              />
            </div>

            <div className={mobileTab === 'ledger' ? 'block' : 'hidden md:block'}>
              <TransactionLedger
                entries={currentBudget.entries}
                categories={currentBudget.categories}
                currencyCode={currencyCode}
                onDeleteEntry={handleDeleteEntry}
                onLoadSample={handleLoadSample}
                onExportCsv={handleExportCsv}
                onFocusLog={() => handleSelectMobileTab('log')}
              />
            </div>
          </>
        )}
      </main>

      <footer className="max-w-[1200px] w-full mx-auto px-4 sm:px-6 py-6 text-xs text-slate-500 flex flex-col sm:flex-row items-center justify-between gap-2">
        <span>Meridian · Saved locally for offline use</span>
        <span>
          Active currency: {currencyCode} ({locationState.countryName})
        </span>
      </footer>

      <OfflineIndicator />
      <MobileBottomNav activeTab={mobileTab} onSelectTab={handleSelectMobileTab} />
    </div>
  );
}
