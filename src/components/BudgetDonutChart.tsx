import { useState } from 'react';
import { formatCurrency } from '../utils/currencyGeo';

interface Segment {
  id: string;
  label: string;
  value: number;
  color: string;
}

interface BudgetDonutChartProps {
  totalIncome: number;
  needsSpent: number;
  wantsSpent: number;
  savingsSpent: number;
  currencyCode: string;
}

export function BudgetDonutChart({
  totalIncome,
  needsSpent,
  wantsSpent,
  savingsSpent,
  currencyCode,
}: BudgetDonutChartProps) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const totalOutflow = needsSpent + wantsSpent + savingsSpent;
  const unspent = Math.max(0, totalIncome - totalOutflow);
  const chartBase = Math.max(totalIncome, totalOutflow, 1);

  const rawSegments: Segment[] = [
    { id: 'needs', label: 'Needs', value: needsSpent, color: '#2563EB' },
    { id: 'wants', label: 'Wants', value: wantsSpent, color: '#D97706' },
    { id: 'savings', label: 'Savings & Debt', value: savingsSpent, color: '#16A34A' },
    { id: 'unspent', label: 'Unspent Cash', value: unspent, color: '#E2E8F0' },
  ];

  const radius = 70;
  const circumference = 2 * Math.PI * radius;

  let cumulativeFraction = 0;
  const arcs = rawSegments.map((seg) => {
    const fraction = totalIncome === 0 && totalOutflow === 0
      ? seg.id === 'unspent'
        ? 1
        : 0
      : seg.value / chartBase;
    const dashLength = fraction * circumference;
    const dashOffset = -cumulativeFraction * circumference;
    cumulativeFraction += fraction;
    return {
      ...seg,
      fraction,
      dashLength,
      dashOffset,
    };
  });

  const usedPct =
    totalIncome > 0 ? Math.min(999, (totalOutflow / totalIncome) * 100) : 0;

  const activeSegment = hoveredId
    ? arcs.find((a) => a.id === hoveredId)
    : null;

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between h-full">
      <div className="flex items-baseline justify-between gap-4 mb-4">
        <div>
          <h2 className="font-display text-base font-bold text-slate-900">
            Monthly Cash Flow Split
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Actual outflow against monthly income
          </p>
        </div>
        <span className="font-mono text-xs font-medium text-slate-500 tabular-nums">
          {totalIncome > 0
            ? `${usedPct.toFixed(1)}% allocated`
            : 'Set income to track'}
        </span>
      </div>

      <div className="flex flex-col sm:flex-row items-center gap-6 my-auto py-2">
        <div className="relative w-44 h-44 shrink-0 flex items-center justify-center">
          <svg
            viewBox="0 0 180 180"
            className="w-full h-full -rotate-90"
            role="img"
            aria-label="Monthly budget allocation donut chart"
          >
            <circle
              cx="90"
              cy="90"
              r={radius}
              fill="none"
              stroke="#F1F5F9"
              strokeWidth="18"
            />
            {arcs.map((arc) => {
              if (arc.dashLength <= 0.1) return null;
              const isDimmed = hoveredId !== null && hoveredId !== arc.id;
              return (
                <circle
                  key={arc.id}
                  cx="90"
                  cy="90"
                  r={radius}
                  fill="none"
                  stroke={arc.color}
                  strokeWidth={hoveredId === arc.id ? '20' : '18'}
                  strokeDasharray={`${arc.dashLength} ${circumference}`}
                  strokeDashoffset={arc.dashOffset}
                  className="transition-opacity duration-150 cursor-pointer"
                  style={{ opacity: isDimmed ? 0.35 : 1 }}
                  onMouseEnter={() => setHoveredId(arc.id)}
                  onMouseLeave={() => setHoveredId(null)}
                />
              );
            })}
          </svg>

          <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none px-4">
            <span className="font-mono text-xl font-bold text-slate-900 tabular-nums">
              {activeSegment
                ? `${(activeSegment.fraction * 100).toFixed(1)}%`
                : totalIncome > 0
                ? `${usedPct.toFixed(0)}%`
                : '0%'}
            </span>
            <span className="text-xs text-slate-500 truncate max-w-[100px]">
              {activeSegment ? activeSegment.label : 'Outflow'}
            </span>
          </div>
        </div>

        <div className="w-full flex-1 space-y-2.5">
          {arcs.map((seg) => {
            const pct = totalIncome > 0 ? (seg.value / totalIncome) * 100 : 0;
            return (
              <div
                key={seg.id}
                onMouseEnter={() => setHoveredId(seg.id)}
                onMouseLeave={() => setHoveredId(null)}
                className={`flex items-center justify-between gap-3 py-1.5 px-2.5 rounded-lg transition-colors cursor-default ${
                  hoveredId === seg.id ? 'bg-slate-50' : ''
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    className="w-2.5 h-2.5 rounded-sm shrink-0"
                    style={{ backgroundColor: seg.color }}
                    aria-hidden="true"
                  />
                  <span className="text-sm font-medium text-slate-700 truncate">
                    {seg.label}
                  </span>
                </div>
                <div className="text-right shrink-0">
                  <div className="font-mono text-sm font-semibold text-slate-900 tabular-nums">
                    {formatCurrency(seg.value, currencyCode)}
                  </div>
                  <div className="font-mono text-[11px] text-slate-500 tabular-nums">
                    {pct.toFixed(1)}%
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
