import { Search, Plus, X } from "lucide-react";

export type ActiveStatusFilter = "ALL" | "ACTIVE" | "INACTIVE";

interface CatalogHeaderToolbarProps {
  title: string;
  subtitle: string;
  totalCount: number;
  search: string;
  onSearchChange: (val: string) => void;
  statusFilter: ActiveStatusFilter;
  onStatusFilterChange: (val: ActiveStatusFilter) => void;
  addButtonLabel: string;
  onAddClick: () => void;
  searchPlaceholder?: string;
}

export default function CatalogHeaderToolbar({
  title,
  subtitle,
  totalCount,
  search,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
  addButtonLabel,
  onAddClick,
  searchPlaceholder = "Search by name...",
}: CatalogHeaderToolbarProps) {
  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between gap-2 sm:items-center sm:gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <h2 className="text-base font-bold text-slate-900 sm:text-lg">
              {title}
            </h2>
            <span className="shrink-0 rounded-full bg-brand-50 px-2 py-0.5 text-[11px] font-bold text-brand-700 tabular-nums sm:px-2.5 sm:text-xs">
              {totalCount}
            </span>
          </div>
          <p className="mt-0.5 text-xs text-slate-500 sm:text-sm">{subtitle}</p>
        </div>

        {/* Grows with the screen: 36px phone, 40px tablet, 44px desktop */}
        <button
          type="button"
          onClick={onAddClick}
          aria-label={addButtonLabel}
          className="inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-xl bg-brand-600 px-3.5 text-xs font-semibold whitespace-nowrap text-white shadow-sm transition hover:bg-brand-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-300 focus-visible:ring-offset-2 sm:h-10 sm:px-4 sm:text-sm lg:h-11 lg:gap-2 lg:px-6 lg:text-[15px]"
        >
          <Plus className="h-4 w-4 shrink-0 lg:h-5 lg:w-5" aria-hidden="true" />
          <span className="sm:hidden">Add</span>
          <span className="hidden sm:inline">{addButtonLabel}</span>
        </button>
      </div>

      <div className="flex flex-col justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-3.5 sm:flex-row sm:items-center">
        {/* Search Input */}
        <div className="relative max-w-md flex-1">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={searchPlaceholder}
            aria-label={searchPlaceholder}
            className="w-full rounded-xl border border-slate-200 bg-slate-50/60 py-2 pr-8 pl-9 text-xs text-slate-800 placeholder-slate-400 focus:border-brand-600 focus:bg-white focus:outline-none [&::-webkit-search-cancel-button]:hidden"
          />
          {search && (
            <button
              type="button"
              onClick={() => onSearchChange("")}
              aria-label="Clear search"
              className="absolute top-1/2 right-2.5 -translate-y-1/2 text-slate-400 hover:text-slate-600"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
        </div>

        {/* Status Filter Pills */}
        <div className="flex shrink-0 items-center gap-1.5 rounded-xl bg-slate-100 p-1">
          {(["ALL", "ACTIVE", "INACTIVE"] as const).map((status) => {
            const isSelected = statusFilter === status;
            const labels: Record<ActiveStatusFilter, string> = {
              ALL: "All",
              ACTIVE: "Active",
              INACTIVE: "Inactive",
            };

            return (
              <button
                key={status}
                type="button"
                onClick={() => onStatusFilterChange(status)}
                aria-pressed={isSelected}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  isSelected
                    ? "bg-white text-slate-900 shadow-2xs"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                {labels[status]}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
