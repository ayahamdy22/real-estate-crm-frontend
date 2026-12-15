import { MapPin, Home, BedDouble } from "lucide-react";
import { type PropertyType } from "../../../store/slices/propertiesApiSlice";
import {
  PROPERTY_TYPES_CONFIG,
  PROPERTY_TYPES_LIST,
  CURRENCY_OPTIONS,
  type CurrencyCode,
} from "../../../common/constants";
import { type LeadFormErrors } from "../../../common/utils";
import { type LeadFormState, type SelectItem } from "./useLeadForm";

interface LeadPreferencesFieldsProps {
  form: LeadFormState;
  errors: LeadFormErrors;
  currency: CurrencyCode;
  setCurrency: (code: CurrencyCode) => void;
  areas: SelectItem[];
  updateField: <K extends keyof LeadFormState>(
    field: K,
    value: LeadFormState[K],
  ) => void;
  clearFieldError: (field: keyof LeadFormErrors) => void;
  toggleArea: (areaId: number) => void;
  getInputClass: (hasError?: string, extraPadding?: string) => string;
}

export default function LeadPreferencesFields({
  form,
  errors,
  currency,
  setCurrency,
  areas,
  updateField,
  clearFieldError,
  toggleArea,
  getInputClass,
}: LeadPreferencesFieldsProps) {
  const currencySymbol =
    CURRENCY_OPTIONS.find((c) => c.code === currency)?.symbol || "EGP";

  return (
    <div className="space-y-5">
      {/* Currency + Budget Min & Max */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-5">
        <div>
          <label className="mb-1.5 block text-xs font-semibold text-slate-700">
            Currency
          </label>
          <select
            value={currency}
            onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-semibold text-slate-800 focus:border-brand-600 focus:outline-none"
          >
            {CURRENCY_OPTIONS.map((c) => (
              <option key={c.code} value={c.code}>
                {c.label}
              </option>
            ))}
          </select>
        </div>

        <div className="sm:col-span-2">
          <label className="mb-1.5 block text-xs font-semibold text-slate-700">
            Min Budget
          </label>
          <div className="relative">
            <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-xs font-bold text-slate-400">
              {currencySymbol}
            </span>
            <input
              type="text"
              inputMode="decimal"
              dir="ltr"
              value={form.budgetMin}
              onChange={(e) => {
                const filtered = e.target.value.replace(/[^0-9.]/g, "");
                updateField("budgetMin", filtered);
                clearFieldError("budgetMax");
              }}
              placeholder={currency === "EGP" ? "2000000" : "50000"}
              className={getInputClass(errors.budgetMin, "pl-11 pr-3")}
            />
          </div>
          {errors.budgetMin && (
            <p className="mt-1 text-xs font-medium text-rose-600">
              {errors.budgetMin}
            </p>
          )}
        </div>

        <div className="sm:col-span-2">
          <label className="mb-1.5 block text-xs font-semibold text-slate-700">
            Max Budget
          </label>
          <div className="relative">
            <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-xs font-bold text-slate-400">
              {currencySymbol}
            </span>
            <input
              type="text"
              inputMode="decimal"
              dir="ltr"
              value={form.budgetMax}
              onChange={(e) => {
                const filtered = e.target.value.replace(/[^0-9.]/g, "");
                updateField("budgetMax", filtered);
              }}
              placeholder={currency === "EGP" ? "4500000" : "120000"}
              className={getInputClass(errors.budgetMax, "pl-11 pr-3")}
            />
          </div>
          {errors.budgetMax && (
            <p className="mt-1 text-xs font-medium text-rose-600">
              {errors.budgetMax}
            </p>
          )}
        </div>
      </div>

      {/* Property Type & Bedrooms */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-xs font-semibold text-slate-700">
            Property Type
          </label>
          <div className="relative">
            <Home className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <select
              value={form.propertyType}
              onChange={(e) =>
                updateField("propertyType", e.target.value as PropertyType | "")
              }
              className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pr-3 pl-10 text-sm focus:border-brand-600 focus:outline-none"
            >
              <option value="">Any Type</option>
              {PROPERTY_TYPES_LIST.map((pt) => (
                <option key={pt} value={pt}>
                  {PROPERTY_TYPES_CONFIG[pt].label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-slate-700">
            Min Bedrooms
          </label>
          <div className="relative">
            <BedDouble className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              inputMode="numeric"
              dir="ltr"
              maxLength={2}
              value={form.bedroomsMin}
              onChange={(e) => {
                const filtered = e.target.value.replace(/\D/g, "");
                updateField("bedroomsMin", filtered);
              }}
              placeholder="3"
              className={getInputClass(errors.bedroomsMin)}
            />
          </div>
          {errors.bedroomsMin && (
            <p className="mt-1 text-xs font-medium text-rose-600">
              {errors.bedroomsMin}
            </p>
          )}
        </div>
      </div>

      {/* Multi-Select Preferred Areas */}
      <div>
        <label className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-slate-700">
          <MapPin className="h-3.5 w-3.5 text-brand-600" />
          <span>Preferred Areas (Select one or more)</span>
        </label>
        {areas.length === 0 ? (
          <p className="text-xs text-slate-400">
            No active areas available yet.
          </p>
        ) : (
          <div className="flex flex-wrap gap-2 rounded-xl border border-slate-200 bg-slate-50/50 p-3">
            {areas.map((area) => {
              const selected = form.preferredAreaIds.includes(area.id);
              return (
                <button
                  key={area.id}
                  type="button"
                  onClick={() => toggleArea(area.id)}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                    selected
                      ? "border-brand-600 bg-brand-600 text-white shadow-2xs"
                      : "border-slate-200 bg-white text-slate-700 hover:border-brand-500/40"
                  }`}
                >
                  {area.name}
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
