import { User, Phone, Mail } from "lucide-react";
import { type LeadStatus } from "../../../store/slices/leadsApiSlice";
import {
  LEAD_STATUS_CONFIG,
  LEAD_STAGES_ORDER,
  VALIDATION_LIMITS,
} from "../../../common/constants";
import { type LeadFormErrors } from "../../../common/utils";
import { type LeadFormState } from "./useLeadForm";

interface LeadBasicInfoFieldsProps {
  form: LeadFormState;
  errors: LeadFormErrors;
  updateField: <K extends keyof LeadFormState>(
    field: K,
    value: LeadFormState[K],
  ) => void;
  getInputClass: (hasError?: string, extraPadding?: string) => string;
}

export default function LeadBasicInfoFields({
  form,
  errors,
  updateField,
  getInputClass,
}: LeadBasicInfoFieldsProps) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      {/* Full Name */}
      <div>
        <label className="mb-1.5 block text-xs font-semibold text-slate-700">
          Client Full Name *
        </label>
        <div className="relative">
          <User className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            maxLength={VALIDATION_LIMITS.NAME_MAX}
            value={form.name}
            onChange={(e) => {
              const filtered = e.target.value.replace(
                /[^a-zA-Z\u0600-\u06FF\s'-]/g,
                "",
              );
              updateField("name", filtered);
            }}
            placeholder="Ahmed Hassan"
            className={getInputClass(errors.name)}
          />
        </div>
        {errors.name && (
          <p className="mt-1 text-xs font-medium text-rose-600">
            {errors.name}
          </p>
        )}
      </div>

      {/* Phone */}
      <div>
        <label className="mb-1.5 block text-xs font-semibold text-slate-700">
          Phone Number *
        </label>
        <div className="relative">
          <Phone className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="tel"
            dir="ltr"
            maxLength={16}
            value={form.phone}
            onChange={(e) => {
              const filtered = e.target.value.replace(/(?!^\+)[^\d]/g, "");
              updateField("phone", filtered);
            }}
            placeholder="01012345678"
            className={getInputClass(errors.phone)}
          />
        </div>
        {errors.phone && (
          <p className="mt-1 text-xs font-medium text-rose-600">
            {errors.phone}
          </p>
        )}
      </div>

      {/* Email */}
      <div>
        <label className="mb-1.5 block text-xs font-semibold text-slate-700">
          Email Address
        </label>
        <div className="relative">
          <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="email"
            dir="ltr"
            value={form.email}
            onChange={(e) => updateField("email", e.target.value.trim())}
            placeholder="client@example.com"
            className={getInputClass(errors.email)}
          />
        </div>
        {errors.email && (
          <p className="mt-1 text-xs font-medium text-rose-600">
            {errors.email}
          </p>
        )}
      </div>

      {/* Pipeline Stage */}
      <div>
        <label className="mb-1.5 block text-xs font-semibold text-slate-700">
          Pipeline Stage
        </label>
        <select
          value={form.status}
          onChange={(e) => updateField("status", e.target.value as LeadStatus)}
          className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-800 focus:border-brand-600 focus:ring-2 focus:ring-brand-600/20 focus:outline-none"
        >
          {LEAD_STAGES_ORDER.map((st) => (
            <option key={st} value={st}>
              {LEAD_STATUS_CONFIG[st].label}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
