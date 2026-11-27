import { formatCurrency } from '../utils/currencyGeo';

interface RuleBreakdownCardProps {
  totalIncome: number;
  needsPlanned: number;
  wantsPlanned: number;
  savingsPlanned: number;
  needsSpent: number;
  wantsSpent: number;
  savingsSpent: number;
  currencyCode: string;
}

export function RuleBreakdownCard({
  totalIncome,
  needsPlanned,
  wantsPlanned,
  savingsPlanned,
  needsSpent,
  wantsSpent,
  savingsSpent,
  currencyCode,
}: RuleBreakdownCardProps) {
  const buckets = [
    {
      id: 'needs',
      title: 'Needs',
      subtitle: 'Housing, groceries, utilities, transport',
      targetPct: 50,
      planned: needsPlanned,
      spent: needsSpent,
      barColor: 'bg-blue-600',
    },
    {
      id: 'wants',
      title: 'Wants',
      subtitle: 'Dining, entertainment, personal lifestyle',
      targetPct: 30,
      planned: wantsPlanned,
      spent: wantsSpent,
      barColor: 'bg-amber-500',
    },
    {
      id: 'savings',
      title: 'Savings & Debt',
      subtitle: 'Emergency fund, investments, debt payoff',
      targetPct: 20,
      planned: savingsPlanned,
      spent: savingsSpent,
      barColor: 'bg-emerald-600',
    },
  ];

  return (
    <section
      id="allocation-split"
      className="bg-white border border-slate-200 rounded-xl p-5"
    >
      <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-2 mb-5">
        <div>
          <h2 className="font-display text-base font-bold text-slate-900">
            50 / 30 / 20 Allocation Guideline
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Compares your planned limits and actual spending against your monthly income
          </p>
        </div>
        <span className="font-mono text-xs text-slate-500 tabular-nums">
          Income basis: {formatCurrency(totalIncome, currencyCode)}
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {buckets.map((bucket) => {
          const targetAmount = (totalIncome * bucket.targetPct) / 100;
          const actualPct = totalIncome > 0 ? (bucket.spent / totalIncome) * 100 : 0;
          const plannedPct = totalIncome > 0 ? (bucket.planned / totalIncome) * 100 : 0;

          let guidance = 'Set monthly income';
          let guidanceTone = 'text-slate-500';
          if (totalIncome > 0) {
            if (bucket.id === 'savings') {
              if (actualPct >= bucket.targetPct) {
                guidance = 'Target met';
                guidanceTone = 'text-emerald-700';
              } else {
                guidance = `${(bucket.targetPct - actualPct).toFixed(1)}% below target`;
                guidanceTone = 'text-amber-700';
              }
            } else if (actualPct > bucket.targetPct + 2) {
              guidance = `${(actualPct - bucket.targetPct).toFixed(1)}% above guideline`;
              guidanceTone = 'text-red-600';
            } else {
              guidance = 'Within guideline';
              guidanceTone = 'text-emerald-700';
            }
          }

          return (
            <div
              key={bucket.id}
              className="border border-slate-200 rounded-lg p-4 flex flex-col justify-between gap-3"
            >
              <div>
                <div className="flex items-baseline justify-between gap-2">
                  <h3 className="font-display text-sm font-bold text-slate-900">
                    {bucket.title}
                  </h3>
                  <span className="font-mono text-xs font-semibold text-slate-500 tabular-nums">
                    Target {bucket.targetPct}%
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-0.5">{bucket.subtitle}</p>
              </div>

              <div className="space-y-2">
                <div className="flex items-baseline justify-between text-xs">
                  <span className="text-slate-600">Actual spent</span>
                  <span className="font-mono font-semibold text-slate-900 tabular-nums">
                    {formatCurrency(bucket.spent, currencyCode)} ({actualPct.toFixed(1)}%)
                  </span>
                </div>

                <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-200 ${bucket.barColor}`}
                    style={{ width: `${Math.min(100, actualPct)}%` }}
                  />
                </div>

                <div className="flex items-center justify-between text-[11px] pt-0.5">
                  <span className={`font-medium ${guidanceTone}`}>{guidance}</span>
                  <span className="font-mono text-slate-500 tabular-nums">
                    Goal {formatCurrency(targetAmount, currencyCode)}
                  </span>
                </div>

                <div className="text-[11px] text-slate-500 font-mono tabular-nums pt-1 border-t border-slate-100 flex justify-between">
                  <span>Planned budget</span>
                  <span>
                    {formatCurrency(bucket.planned, currencyCode)} ({plannedPct.toFixed(1)}%)
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
