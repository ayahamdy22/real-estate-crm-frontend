import { useState, type FormEvent } from "react";
import { X, Loader2, CalendarPlus, User, FileText } from "lucide-react";
import { useCreateFollowUpMutation } from "../../store/slices/followUpsApiSlice";
import { useGetLeadsQuery } from "../../store/slices/leadsApiSlice";
import { VALIDATION_LIMITS } from "../../common/constants";
import { useAppDispatch } from "../../store/store";
import { showNotification } from "../../store/slices/uiSlice";
import {
  getLocalDatetimeNow,
  isNotPastDatetime,
  getApiErrorMessage,
} from "../../common/utils";

interface FollowUpFormModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function FollowUpFormModal({
  isOpen,
  onClose,
}: FollowUpFormModalProps) {
  const dispatch = useAppDispatch();
  const { data: leadsRes } = useGetLeadsQuery(
    { limit: 100 },
    { skip: !isOpen },
  );
  const [createFollowUp, { isLoading }] = useCreateFollowUpMutation();

  const [minDateTime] = useState(() => getLocalDatetimeNow());
  const [leadId, setLeadId] = useState("");
  const [dueAt, setDueAt] = useState("");
  const [notes, setNotes] = useState("");

  if (!isOpen) return null;

  const leads = leadsRes?.data || [];

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!leadId || !dueAt) return;

    if (!isNotPastDatetime(dueAt)) {
      dispatch(
        showNotification({
          type: "error",
          message: "Please choose a current or future date and time.",
        }),
      );
      return;
    }

    try {
      await createFollowUp({
        leadId: Number(leadId),
        dueAt: new Date(dueAt).toISOString(),
        ...(notes.trim() && { notes: notes.trim() }),
      }).unwrap();

      dispatch(
        showNotification({
          type: "success",
          message: "Follow-up scheduled successfully!",
        }),
      );
      onClose();
    } catch (err) {
      dispatch(
        showNotification({
          type: "error",
          message: getApiErrorMessage(err, "Failed to schedule follow-up."),
        }),
      );
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs"
        onClick={onClose}
      />

      <div className="relative z-10 w-full max-w-lg overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl animate-fade-in">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Schedule Follow-up
            </h2>
            <p className="text-xs text-slate-500">
              Set a reminder to call, message, or meet a lead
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

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4 p-6">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Select Client (Lead) *
            </label>
            <div className="relative">
              <User className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <select
                required
                value={leadId}
                onChange={(e) => setLeadId(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pr-3 pl-10 text-sm focus:border-brand-600 focus:outline-none"
              >
                <option value="">Choose a lead...</option>
                {leads.map((lead) => (
                  <option key={lead.id} value={lead.id}>
                    {lead.name} ({lead.phone})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Due Date & Time *
            </label>
            <input
              type="datetime-local"
              required
              dir="ltr"
              min={minDateTime}
              value={dueAt}
              onChange={(e) => setDueAt(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-brand-600 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Action / Reminder Note
            </label>
            <div className="relative">
              <FileText className="pointer-events-none absolute top-3 left-3.5 h-4 w-4 text-slate-400" />
              <textarea
                rows={3}
                maxLength={VALIDATION_LIMITS.NOTES_MAX}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Send brochure on WhatsApp and confirm Friday site visit..."
                className="w-full rounded-xl border border-slate-200 py-2.5 pr-3 pl-10 text-sm focus:border-brand-600 focus:outline-none"
              />
            </div>
          </div>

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
              disabled={isLoading || !leadId || !dueAt}
              className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-2 text-sm font-semibold text-white shadow-sm hover:bg-brand-700 disabled:opacity-60"
            >
              {isLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <CalendarPlus className="h-4 w-4" />
              )}
              <span>Schedule Reminder</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
