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
}: PropertyFiltersBarProps) {
  return (
    <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-6">
        {/* Search Title */}
        <div className="relative lg:col-span-2">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search properties by title..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50/60 py-2 pr-3 pl-10 text-sm text-slate-900 placeholder-slate-400 focus:border-brand-600 focus:bg-white focus:outline-none"
          />
        </div>

        {/* Property Type */}
        <select
          aria-label="Filter by property type"
          value={propertyType}
          onChange={(e) =>
            onPropertyTypeChange(e.target.value as PropertyType | "")
          }
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 focus:border-brand-600 focus:outline-none"
        >
          <option value="">All Property Types</option>
          {PROPERTY_TYPES_LIST.map((pt) => (
            <option key={pt} value={pt}>
              {PROPERTY_TYPES_CONFIG[pt].label}
            </option>
          ))}
        </select>

        {/* Area */}
        <select
          aria-label="Filter by area"
          value={areaId}
          onChange={(e) => onAreaIdChange(e.target.value)}
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 focus:border-brand-600 focus:outline-none"
        >
          <option value="">All Areas</option>
          {areas.map((area) => (
            <option key={area.id} value={area.id}>
              {area.name}
            </option>
          ))}
        </select>

        {/* Status */}
        <select
          aria-label="Filter by status"
          value={status}
          onChange={(e) =>
            onStatusChange(e.target.value as PropertyStatus | "")
          }
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 focus:border-brand-600 focus:outline-none"
        >
          <option value="">All Statuses</option>
          {PROPERTY_STATUS_LIST.map((st) => (
            <option key={st} value={st}>
              {PROPERTY_STATUS_CONFIG[st].label}
            </option>
          ))}
        </select>

        {/* Price Range */}
        <div className="flex items-center gap-2">
          <input
            type="text"
            inputMode="numeric"
            dir="ltr"
            value={minPrice}
            onChange={(e) =>
              onMinPriceChange(e.target.value.replace(/\D/g, ""))
            }
            placeholder="Min EGP"
            className="w-full rounded-xl border border-slate-200 px-2.5 py-2 text-xs focus:border-brand-600 focus:outline-none"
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
            className="w-full rounded-xl border border-slate-200 px-2.5 py-2 text-xs focus:border-brand-600 focus:outline-none"
          />
        </div>
      </div>

      {hasActiveFilters && (
        <div className="flex justify-end">
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-600 hover:text-brand-700"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset all filters</span>
          </button>
        </div>
      )}
    </div>
  );
}
