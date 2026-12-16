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
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-bold text-slate-900">{title}</h2>
            <span className="rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-bold text-brand-700">
              {totalCount}
            </span>
          </div>
          <p className="mt-0.5 text-xs text-slate-500">{subtitle}</p>
        </div>

        <button
          type="button"
          onClick={onAddClick}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-600 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-brand-700"
        >
          <Plus className="h-4 w-4" />
          <span>{addButtonLabel}</span>
        </button>
      </div>

      <div className="flex flex-col justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-3.5 sm:flex-row sm:items-center">
        {/* Search Input */}
        <div className="relative flex-1 max-w-md">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={searchPlaceholder}
            className="w-full rounded-xl border border-slate-200 bg-slate-50/60 py-2 pr-8 pl-9 text-xs text-slate-800 placeholder-slate-400 focus:border-brand-600 focus:bg-white focus:outline-none"
          />
          {search && (
            <button
              type="button"
              onClick={() => onSearchChange("")}
              aria-label="Clear search"
              className="absolute top-1/2 right-2.5 -translate-y-1/2 text-slate-400 hover:text-slate-600"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        {/* Status Filter Pills */}
        <div className="flex items-center gap-1.5 rounded-xl bg-slate-100 p-1">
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
