import { useState, type FormEvent } from "react";
import { CalendarPlus, CheckCircle2, Clock, Loader2 } from "lucide-react";
import { type LeadFollowUp } from "../../../store/slices/leadsApiSlice";
import {
  useCreateFollowUpMutation,
  useUpdateFollowUpStatusMutation,
} from "../../../store/slices/followUpsApiSlice";
import { VALIDATION_LIMITS } from "../../../constants";
import { useAppDispatch } from "../../../store/store";
import { showNotification } from "../../../store/slices/uiSlice";
import { formatDateTime } from "../../../utils";

interface LeadFollowUpsTabProps {
  leadId: number;
  followUps: LeadFollowUp[];
}

export default function LeadFollowUpsTab({
  leadId,
  followUps,
}: LeadFollowUpsTabProps) {
  const dispatch = useAppDispatch();
  const [createFollowUp, { isLoading: isCreating }] =
    useCreateFollowUpMutation();
  const [updateFollowUpStatus, { isLoading: isUpdating }] =
    useUpdateFollowUpStatusMutation();

  const [dueAt, setDueAt] = useState("");
  const [notes, setNotes] = useState("");

  const handleSchedule = async (e: FormEvent) => {
    e.preventDefault();
    if (!dueAt) return;

    try {
      await createFollowUp({
        leadId,
        dueAt: new Date(dueAt).toISOString(),
        ...(notes.trim() && { notes: notes.trim() }),
      }).unwrap();
      setDueAt("");
      setNotes("");
      dispatch(
        showNotification({
          type: "success",
          message: "Follow-up reminder scheduled!",
        }),
      );
    } catch {
      dispatch(
        showNotification({
          type: "error",
          message: "Failed to schedule follow-up.",
        }),
      );
    }
  };

  const handleComplete = async (id: number) => {
    try {
      await updateFollowUpStatus({ id, status: "COMPLETED" }).unwrap();
      dispatch(
        showNotification({
          type: "success",
          message: "Follow-up marked as completed.",
        }),
      );
    } catch {
      dispatch(
        showNotification({
          type: "error",
          message: "Failed to update follow-up status.",
        }),
      );
    }
  };

  return (
    <div className="space-y-6">
      {/* Schedule New Follow-up */}
      <form
        onSubmit={handleSchedule}
        className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs"
      >
        <h3 className="mb-3 text-sm font-bold text-slate-900">
          Schedule Next Follow-up
        </h3>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">
              Date & Time *
            </label>
            <input
              type="datetime-local"
              required
              dir="ltr"
              value={dueAt}
              onChange={(e) => setDueAt(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-brand-600 focus:outline-none"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-semibold text-slate-600">
              Reminder Note
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                maxLength={VALIDATION_LIMITS.NOTES_MAX}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Call to confirm site visit time..."
                className="flex-1 rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-brand-600 focus:outline-none"
              />
              <button
                type="submit"
                disabled={isCreating || !dueAt}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-50"
              >
                {isCreating ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <CalendarPlus className="h-4 w-4" />
                )}
                <span>Schedule</span>
              </button>
            </div>
          </div>
        </div>
      </form>

      {/* Follow-ups List */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs">
        <h3 className="mb-4 text-sm font-bold text-slate-900">
          Scheduled Tasks ({followUps.length})
        </h3>

        {followUps.length === 0 ? (
          <p className="py-8 text-center text-xs text-slate-400">
            No follow-up tasks scheduled for this lead.
          </p>
        ) : (
          <div className="divide-y divide-slate-100">
            {followUps.map((task) => {
              const isCompleted = task.status === "COMPLETED";
              const isOverdue =
                !isCompleted &&
                (task.status === "OVERDUE" ||
                  new Date(task.dueAt) < new Date());

              return (
                <div
                  key={task.id}
                  className="flex flex-col justify-between gap-3 py-3.5 first:pt-0 last:pb-0 sm:flex-row sm:items-center"
                >
                  <div className="flex items-start gap-3">
                    <div
                      className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                        isCompleted
                          ? "bg-emerald-50 text-emerald-600"
                          : isOverdue
                            ? "bg-rose-50 text-rose-600"
                            : "bg-amber-50 text-amber-600"
                      }`}
                    >
                      {isCompleted ? (
                        <CheckCircle2 className="h-4 w-4" />
                      ) : (
                        <Clock className="h-4 w-4" />
                      )}
                    </div>

                    <div>
                      <p
                        className={`text-sm font-semibold ${
                          isCompleted
                            ? "line-through text-slate-400"
                            : "text-slate-900"
                        }`}
                      >
                        {task.notes || "Follow-up call / check-in"}
                      </p>
                      <p
                        className={`mt-0.5 text-xs ${
                          isOverdue
                            ? "font-semibold text-rose-600"
                            : "text-slate-500"
                        }`}
                      >
                        Due: {formatDateTime(task.dueAt)}
                        {isOverdue && " (Overdue)"}
                      </p>
                    </div>
                  </div>

                  {!isCompleted ? (
                    <button
                      type="button"
                      disabled={isUpdating}
                      onClick={() => handleComplete(task.id)}
                      className="inline-flex items-center gap-1.5 self-start rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-100 sm:self-auto"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      <span>Mark Done</span>
                    </button>
                  ) : (
                    <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                      Completed
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
