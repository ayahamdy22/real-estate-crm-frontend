import { X, Loader2 } from "lucide-react";
import { type Lead } from "../../store/slices/leadsApiSlice";
import { useLeadForm } from "./form/useLeadForm";
import LeadBasicInfoFields from "./form/LeadBasicInfoFields";
import LeadPreferencesFields from "./form/LeadPreferencesFields";
import LeadAssignmentFields from "./form/LeadAssignmentFields";

interface LeadFormModalProps {
  isOpen: boolean;
  editingLead: Lead | null;
  onClose: () => void;
}

export default function LeadFormModal({
  isOpen,
  editingLead,
  onClose,
}: LeadFormModalProps) {
  if (!isOpen) return null;

  return (
    <LeadFormContent
      key={`${editingLead?.id ?? "new"}-${isOpen}`}
      editingLead={editingLead}
      onClose={onClose}
    />
  );
}

function LeadFormContent({
  editingLead,
  onClose,
}: Omit<LeadFormModalProps, "isOpen">) {
  const {
    form,
    errors,
    submitError,
    currency,
    setCurrency,
    updateField,
    clearFieldError,
    toggleArea,
    handleSubmit,
    isSubmitting,
    canAssignAgent,
    areas,
    sources,
    agents,
  } = useLeadForm(editingLead, onClose);

  const getInputClass = (hasError?: string, extraPadding = "pl-10 pr-3") =>
    `w-full rounded-xl border py-2.5 text-sm transition focus:ring-2 focus:outline-none ${extraPadding} ${
      hasError
        ? "border-rose-400 bg-rose-50/30 text-slate-900 focus:border-rose-500 focus:ring-rose-500/20"
        : "border-slate-200 bg-white text-slate-900 focus:border-brand-600 focus:ring-brand-600/20"
    }`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs"
        onClick={onClose}
      />

      <div className="relative z-10 flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl animate-fade-in">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              {editingLead ? "Edit Lead Details" : "Add New Lead"}
            </h2>
            <p className="text-xs text-slate-500">
              Capture client preferences for accurate property matching
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Form Body */}
        <form
          onSubmit={handleSubmit}
          noValidate
          className="space-y-5 overflow-y-auto p-6"
        >
          <LeadBasicInfoFields
            form={form}
            errors={errors}
            updateField={updateField}
            getInputClass={getInputClass}
          />

          <LeadPreferencesFields
            form={form}
            errors={errors}
            currency={currency}
            setCurrency={setCurrency}
            areas={areas}
            updateField={updateField}
            clearFieldError={clearFieldError}
            toggleArea={toggleArea}
            getInputClass={getInputClass}
          />

          <LeadAssignmentFields
            form={form}
            errors={errors}
            canAssignAgent={canAssignAgent}
            sources={sources}
            agents={agents}
            updateField={updateField}
            getInputClass={getInputClass}
          />

          {/* Footer Actions */}
          {submitError && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700">
              {submitError}
            </div>
          )}
          <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-2 text-sm font-semibold text-white shadow-sm hover:bg-brand-700 disabled:opacity-60"
            >
              {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>{editingLead ? "Save Changes" : "Create Lead"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
