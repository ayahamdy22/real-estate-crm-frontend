import { Search, RotateCcw } from "lucide-react";
import {
  type PropertyType,
  type PropertyStatus,
} from "../../store/slices/propertiesApiSlice";
import {
  PROPERTY_TYPES_CONFIG,
  PROPERTY_TYPES_LIST,
  PROPERTY_STATUS_CONFIG,
  PROPERTY_STATUS_LIST,
} from "../../common/constants";

interface AreaOption {
  id: number;
  name: string;
}

interface PropertyFiltersBarProps {
  search: string;
  onSearchChange: (val: string) => void;
  propertyType: PropertyType | "";
  onPropertyTypeChange: (val: PropertyType | "") => void;
  status: PropertyStatus | "";
  onStatusChange: (val: PropertyStatus | "") => void;
  areaId: string;
  onAreaIdChange: (val: string) => void;
  minPrice: string;
  onMinPriceChange: (val: string) => void;
  maxPrice: string;
  onMaxPriceChange: (val: string) => void;
  areas: AreaOption[];
  hasActiveFilters: boolean;
  onReset: () => void;
  onAddClick?: () => void;
  canManage?: boolean;
}

export default function PropertyFiltersBar({
  search,
  onSearchChange,
  propertyType,
  onPropertyTypeChange,
  status,
  onStatusChange,
  areaId,
  onAreaIdChange,
  minPrice,
  onMinPriceChange,
  maxPrice,
  onMaxPriceChange,
  areas,
  hasActiveFilters,
  onReset,
  onAddClick,
  canManage,
}: PropertyFiltersBarProps) {
  return (
    <div className="space-y-2.5 rounded-2xl border border-slate-200 bg-white p-3 shadow-2xs sm:p-4">
      {/* Row 1: Search + Add Button */}
      <div className="flex items-center gap-2 sm:gap-3">
        <div className="relative min-w-0 flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search by title..."
            className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50/70 pr-3 pl-9 text-sm text-slate-900 placeholder-slate-400 transition focus:border-brand-600 focus:bg-white focus:outline-none"
          />
        </div>

        {canManage && onAddClick && (
          <button
            type="button"
            onClick={onAddClick}
            className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-xl bg-brand-600 px-3.5 text-xs font-semibold text-white shadow-xs transition hover:bg-brand-700 sm:px-4 sm:text-sm"
          >
            <span className="text-base leading-none">+</span>
            <span className="hidden sm:inline">Add Property</span>
            <span className="sm:hidden">Add</span>
          </button>
        )}
      </div>

      {/* Row 2: Filters (2 clean rows on mobile, 1 row on desktop) */}
      <div className="grid grid-cols-3 gap-2 lg:grid-cols-12">
        <select
          aria-label="Filter by property type"
          value={propertyType}
          onChange={(e) =>
            onPropertyTypeChange(e.target.value as PropertyType | "")
          }
          className="h-9 min-w-0 rounded-xl border border-slate-200 bg-white px-2 text-xs font-semibold text-slate-700 focus:border-brand-600 focus:outline-none lg:col-span-2 lg:px-3"
        >
          <option value="">All Types</option>
          {PROPERTY_TYPES_LIST.map((pt) => (
            <option key={pt} value={pt}>
              {PROPERTY_TYPES_CONFIG[pt].label}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by area"
          value={areaId}
          onChange={(e) => onAreaIdChange(e.target.value)}
          className="h-9 min-w-0 rounded-xl border border-slate-200 bg-white px-2 text-xs font-semibold text-slate-700 focus:border-brand-600 focus:outline-none lg:col-span-2 lg:px-3"
        >
          <option value="">All Areas</option>
          {areas.map((area) => (
            <option key={area.id} value={area.id}>
              {area.name}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by status"
          value={status}
          onChange={(e) =>
            onStatusChange(e.target.value as PropertyStatus | "")
          }
          className="h-9 min-w-0 rounded-xl border border-slate-200 bg-white px-2 text-xs font-semibold text-slate-700 focus:border-brand-600 focus:outline-none lg:col-span-2 lg:px-3"
        >
          <option value="">All Statuses</option>
          {PROPERTY_STATUS_LIST.map((st) => (
            <option key={st} value={st}>
              {PROPERTY_STATUS_CONFIG[st].label}
            </option>
          ))}
        </select>

        {/* Min / Max Price */}
        <div className="col-span-3 grid grid-cols-2 gap-2 lg:col-span-4">
          <input
            type="text"
            inputMode="numeric"
            dir="ltr"
            value={minPrice}
            onChange={(e) =>
              onMinPriceChange(e.target.value.replace(/\D/g, ""))
            }
            placeholder="Min EGP"
            className="h-9 w-full min-w-0 rounded-xl border border-slate-200 px-3 text-xs focus:border-brand-600 focus:outline-none"
          />
          <input
            type="text"
            inputMode="numeric"
            dir="ltr"
            value={maxPrice}
            onChange={(e) =>
              onMaxPriceChange(e.target.value.replace(/\D/g, ""))
            }
            placeholder="Max EGP"
            className="h-9 w-full min-w-0 rounded-xl border border-slate-200 px-3 text-xs focus:border-brand-600 focus:outline-none"
          />
        </div>

        {/* Reset */}
        {hasActiveFilters && (
          <button
            type="button"
            onClick={onReset}
            className="col-span-3 inline-flex h-9 items-center justify-center gap-1.5 rounded-xl border border-brand-200 bg-brand-50/70 px-3 text-xs font-semibold text-brand-700 transition hover:bg-brand-100 lg:col-span-2"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset</span>
          </button>
        )}
      </div>
    </div>
  );
}
