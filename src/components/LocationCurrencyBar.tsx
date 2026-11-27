import { ChevronLeft, ChevronRight, Crosshair, Loader2, RotateCcw } from 'lucide-react';
import { LocationCurrencyState } from '../types/budget';
import { CurrencyOption } from '../utils/currencyGeo';
import { formatMonthLabel } from '../data/defaultBudget';

interface LocationCurrencyBarProps {
  activePage: 'budget' | 'debt';
  locationState: LocationCurrencyState;
  currencyOptions: CurrencyOption[];
  isDetectingIp: boolean;
  isDetectingGps: boolean;
  gpsFeedback: string | null;
  monthKey: string;
  onShiftMonth: (delta: number) => void;
  onSelectCurrency: (currencyCode: string) => void;
  onDetectGps: () => void;
  onResetAutoDetect: () => void;
}

const SOURCE_LABELS: Record<LocationCurrencyState['detectionSource'], string> = {
  gps: 'Detected via GPS location',
  ip: 'Detected via IP location',
  timezone: 'Detected via device timezone',
  manual: 'Manual currency override',
};

export function LocationCurrencyBar({
  activePage,
  locationState,
  currencyOptions,
  isDetectingIp,
  isDetectingGps,
  gpsFeedback,
  monthKey,
  onShiftMonth,
  onSelectCurrency,
  onDetectGps,
  onResetAutoDetect,
}: LocationCurrencyBarProps) {
  const locationLabel = locationState.city
    ? `${locationState.city}, ${locationState.countryName}`
    : locationState.countryName;

  return (
    <section
      aria-label="Workspace controls and location currency"
      className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5"
    >
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <h1 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
              {activePage === 'debt' ? 'Debt Payoff Report' : 'Monthly Budget Planner'}
            </h1>
            <span className="text-slate-300" aria-hidden="true">
              /
            </span>
            <span className="font-mono text-sm font-semibold text-blue-600 tabular-nums">
              {locationState.currencyCode}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs sm:text-sm text-slate-500">
            <span className="text-slate-700 font-medium">{locationLabel}</span>
            <span aria-hidden="true">·</span>
            <span>
              {isDetectingIp
                ? 'Refining location currency...'
                : SOURCE_LABELS[locationState.detectionSource]}
            </span>
            {locationState.timezone && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-mono text-xs text-slate-500">{locationState.timezone}</span>
              </>
            )}
          </div>

          {gpsFeedback && (
            <p className="text-xs text-amber-700 pt-0.5" role="status">
              {gpsFeedback}
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Month Switcher (Monthly Budget view only) */}
          {activePage === 'budget' && (
            <div className="inline-flex items-center border border-slate-200 rounded-lg bg-slate-50 p-0.5">
              <button
                type="button"
                onClick={() => onShiftMonth(-1)}
                aria-label="Previous month"
                className="p-2 text-slate-600 hover:text-slate-900 hover:bg-white rounded-md transition-colors focus-visible:outline-2 focus-visible:outline-blue-600"
              >
                <ChevronLeft className="w-4 h-4" aria-hidden="true" />
              </button>
              <span className="px-3 text-sm font-semibold text-slate-800 whitespace-nowrap min-w-[136px] text-center">
                {formatMonthLabel(monthKey)}
              </span>
              <button
                type="button"
                onClick={() => onShiftMonth(1)}
                aria-label="Next month"
                className="p-2 text-slate-600 hover:text-slate-900 hover:bg-white rounded-md transition-colors focus-visible:outline-2 focus-visible:outline-blue-600"
              >
                <ChevronRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          )}

          {/* Currency Selector */}
          <div className="flex items-center gap-2">
            <label htmlFor="currency-select" className="sr-only">
              Currency
            </label>
            <select
              id="currency-select"
              value={locationState.currencyCode}
              onChange={(e) => onSelectCurrency(e.target.value)}
              className="h-10 px-3 text-sm font-medium text-slate-800 bg-white border border-slate-200 rounded-lg hover:border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
            >
              {currencyOptions.map((opt) => (
                <option key={opt.code} value={opt.code}>
                  {opt.code} ({opt.symbol}) — {opt.name}
                </option>
              ))}
            </select>
          </div>

          {/* GPS Pinpoint Button */}
          <button
            type="button"
            onClick={onDetectGps}
            disabled={isDetectingGps}
            className="inline-flex items-center gap-2 h-10 px-3.5 text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 hover:text-slate-900 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-blue-600"
          >
            {isDetectingGps ? (
              <Loader2 className="w-4 h-4 animate-spin text-blue-600" aria-hidden="true" />
            ) : (
              <Crosshair className="w-4 h-4 text-blue-600" aria-hidden="true" />
            )}
            <span>{isDetectingGps ? 'Locating...' : 'Use GPS'}</span>
          </button>

          {locationState.detectionSource === 'manual' && (
            <button
              type="button"
              onClick={onResetAutoDetect}
              className="inline-flex items-center gap-1.5 h-10 px-3 text-sm font-medium text-blue-600 hover:text-blue-700 hover:bg-blue-50 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Auto-detect</span>
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
