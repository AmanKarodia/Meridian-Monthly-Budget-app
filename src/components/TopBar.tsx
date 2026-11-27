import { Download } from 'lucide-react';
import { PWAInstallButton } from './PWAInstallButton';

export type ActivePage = 'budget' | 'debt';

interface TopBarProps {
  activePage: ActivePage;
  onSelectPage: (page: ActivePage, sectionId?: string) => void;
  onExportCsv: () => void;
  hasEntries: boolean;
}

export function TopBar({
  activePage,
  onSelectPage,
  onExportCsv,
  hasEntries,
}: TopBarProps) {
  const exportButton = (
    <button
      type="button"
      onClick={onExportCsv}
      disabled={!hasEntries}
      className="inline-flex items-center gap-2 min-h-[40px] px-4 py-2 text-sm font-medium rounded-lg bg-blue-600 text-white hover:bg-blue-700 disabled:bg-slate-200 disabled:text-slate-500 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
    >
      <Download className="w-4 h-4" aria-hidden="true" />
      <span>Export CSV</span>
    </button>
  );

  return (
    <header className="bg-white border-b border-slate-200">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-8">
        <button
          type="button"
          onClick={() => onSelectPage('budget', 'overview')}
          className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 cursor-pointer"
        >
          Meridian
        </button>

        <nav
          aria-label="Primary pages and sections"
          className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600"
        >
          <button
            type="button"
            onClick={() => onSelectPage('budget', 'overview')}
            className={`transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activePage === 'budget'
                ? 'text-blue-600 font-semibold'
                : 'hover:text-slate-900'
            }`}
          >
            Monthly Budget
          </button>
          <button
            type="button"
            onClick={() => onSelectPage('debt')}
            className={`transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activePage === 'debt'
                ? 'text-blue-600 font-semibold'
                : 'hover:text-slate-900'
            }`}
          >
            Debt Tracker
          </button>
          <button
            type="button"
            onClick={() => onSelectPage('budget', 'categories')}
            className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Categories
          </button>
          <button
            type="button"
            onClick={() => onSelectPage('budget', 'ledger')}
            className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Ledger
          </button>
        </nav>

        <div className="flex items-center shrink-0">
          <PWAInstallButton fallbackAction={exportButton} />
        </div>
      </div>
    </header>
  );
}
