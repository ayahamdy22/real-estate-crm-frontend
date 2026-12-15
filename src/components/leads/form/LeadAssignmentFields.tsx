import { Share2, UserCheck, FileText } from "lucide-react";
import { VALIDATION_LIMITS } from "../../../common/constants";
import { type LeadFormErrors } from "../../../common/utils";
import {
  type LeadFormState,
  type SelectItem,
  type AgentItem,
} from "./useLeadForm";

interface LeadAssignmentFieldsProps {
  form: LeadFormState;
  errors: LeadFormErrors;
  canAssignAgent: boolean;
  sources: SelectItem[];
  agents: AgentItem[];
  updateField: <K extends keyof LeadFormState>(
    field: K,
    value: LeadFormState[K],
  ) => void;
  getInputClass: (hasError?: string, extraPadding?: string) => string;
}

export default function LeadAssignmentFields({
  form,
  errors,
  canAssignAgent,
  sources,
  agents,
  updateField,
  getInputClass,
}: LeadAssignmentFieldsProps) {
  return (
    <div className="space-y-5">
      {/* Source & Owner */}
      <div
        className={`grid grid-cols-1 gap-4 ${
          canAssignAgent ? "sm:grid-cols-2" : ""
        }`}
      >
        <div>
          <label className="mb-1.5 block text-xs font-semibold text-slate-700">
            Lead Source
          </label>
          <div className="relative">
            <Share2 className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <select
              value={form.sourceId}
              onChange={(e) => updateField("sourceId", e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pr-3 pl-10 text-sm focus:border-brand-600 focus:outline-none"
            >
              <option value="">Select Source</option>
              {sources.map((src) => (
                <option key={src.id} value={src.id}>
                  {src.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {canAssignAgent && (
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Lead Owner (Sales Agent)
            </label>
            <div className="relative">
              <UserCheck className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <select
                value={form.ownerId}
                onChange={(e) => updateField("ownerId", e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pr-3 pl-10 text-sm focus:border-brand-600 focus:outline-none"
              >
                <option value="">Assign to me (Default)</option>
                {agents.map((ag) => (
                  <option key={ag.id} value={ag.id}>
                    {ag.name} ({ag.role.replace(/_/g, " ")})
                  </option>
                ))}
              </select>
            </div>
          </div>
        )}
      </div>

      {/* Notes */}
      <div>
        <div className="mb-1.5 flex items-center justify-between">
          <label className="text-xs font-semibold text-slate-700">
            Requirements & Notes
          </label>
          <span className="text-[11px] text-slate-400">
            {form.notes.length}/{VALIDATION_LIMITS.NOTES_MAX}
          </span>
        </div>
        <div className="relative">
          <FileText className="pointer-events-none absolute top-3 left-3.5 h-4 w-4 text-slate-400" />
          <textarea
            rows={3}
            maxLength={VALIDATION_LIMITS.NOTES_MAX}
            value={form.notes}
            onChange={(e) => updateField("notes", e.target.value)}
            placeholder="Looking for a 3-bedroom apartment with garden view..."
            className={getInputClass(errors.notes)}
          />
        </div>
        {errors.notes && (
          <p className="mt-1 text-xs font-medium text-rose-600">
            {errors.notes}
          </p>
        )}
      </div>
    </div>
  );
}
