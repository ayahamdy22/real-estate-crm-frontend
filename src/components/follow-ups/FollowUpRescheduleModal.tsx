import { useState, type FormEvent } from "react";
import { X, Loader2, CalendarClock, FileText } from "lucide-react";
import {
  type FollowUp,
  useUpdateFollowUpMutation,
} from "../../store/slices/followUpsApiSlice";
import { VALIDATION_LIMITS } from "../../common/constants";
import { useAppDispatch } from "../../store/store";
import { showNotification } from "../../store/slices/uiSlice";
import {
  getLocalDatetimeNow,
  toLocalDatetimeValue,
  isNotPastDatetime,
  getApiErrorMessage,
} from "../../common/utils";

interface FollowUpRescheduleModalProps {
  followUp: FollowUp | null;
  onClose: () => void;
}

export default function FollowUpRescheduleModal({
  followUp,
  onClose,
}: FollowUpRescheduleModalProps) {
  const dispatch = useAppDispatch();
  const [updateFollowUp, { isLoading }] = useUpdateFollowUpMutation();

  const [minDateTime] = useState(() => getLocalDatetimeNow());
  const [dueAt, setDueAt] = useState(() => {
    const existingValue = toLocalDatetimeValue(followUp?.dueAt);
    const minValue = getLocalDatetimeNow();
    return existingValue && existingValue >= minValue
      ? existingValue
      : minValue;
  });
  const [notes, setNotes] = useState(() => followUp?.notes || "");

  if (!followUp) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!dueAt) return;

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
      await updateFollowUp({
        id: followUp.id,
        dueAt,
        notes: notes.trim(),
      }).unwrap();

      dispatch(
        showNotification({
          type: "success",
          message: "Follow-up rescheduled successfully.",
        }),
      );
      onClose();
    } catch (err) {
      dispatch(
        showNotification({
          type: "error",
          message: getApiErrorMessage(err, "Failed to reschedule follow-up."),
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

      <div className="relative z-10 w-full max-w-md overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl animate-fade-in">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Reschedule Follow-up
            </h2>
            <p className="text-xs text-slate-500">
              {followUp.lead?.name
                ? `Update reminder for ${followUp.lead.name}`
                : "Update due date or reminder note"}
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
              New Due Date & Time *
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
              Updated Note
            </label>
            <div className="relative">
              <FileText className="pointer-events-none absolute top-3 left-3.5 h-4 w-4 text-slate-400" />
              <textarea
                rows={3}
                maxLength={VALIDATION_LIMITS.NOTES_MAX}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Client asked to call back tomorrow afternoon..."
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
              disabled={isLoading || !dueAt}
              className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-2 text-sm font-semibold text-white shadow-sm hover:bg-brand-700 disabled:opacity-60"
            >
              {isLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <CalendarClock className="h-4 w-4" />
              )}
              <span>Save Schedule</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
