import { useState, type FormEvent } from "react";
import {
  CalendarPlus,
  CalendarClock,
  CheckCircle2,
  Clock,
  Loader2,
  X,
} from "lucide-react";
import { type LeadFollowUp } from "../../../store/slices/leadsApiSlice";
import {
  useCreateFollowUpMutation,
  useUpdateFollowUpMutation,
  useUpdateFollowUpStatusMutation,
} from "../../../store/slices/followUpsApiSlice";
import { VALIDATION_LIMITS } from "../../../common/constants";
import { useAppDispatch } from "../../../store/store";
import { showNotification } from "../../../store/slices/uiSlice";
import {
  formatDateTime,
  getLocalDatetimeNow,
  toLocalDatetimeValue,
  isNotPastDatetime,
  getApiErrorMessage,
} from "../../../common/utils";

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
  const [updateFollowUp, { isLoading: isSavingEdit }] =
    useUpdateFollowUpMutation();
  const [updateFollowUpStatus, { isLoading: isUpdating }] =
    useUpdateFollowUpStatusMutation();

  const [minDateTime] = useState(() => getLocalDatetimeNow());
  const [nowMs] = useState(() => Date.now());

  const [dueAt, setDueAt] = useState("");
  const [notes, setNotes] = useState("");

  const [editingTask, setEditingTask] = useState<LeadFollowUp | null>(null);
  const [editDueAt, setEditDueAt] = useState("");
  const [editNotes, setEditNotes] = useState("");

  const handleSchedule = async (e: FormEvent) => {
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
    } catch (err) {
      dispatch(
        showNotification({
          type: "error",
          message: getApiErrorMessage(err, "Failed to schedule follow-up."),
        }),
      );
    }
  };

  const openEditModal = (task: LeadFollowUp) => {
    const minNow = getLocalDatetimeNow();
    const currentLocal = toLocalDatetimeValue(task.dueAt);
    setEditingTask(task);
    setEditDueAt(
      currentLocal && currentLocal >= minNow
        ? currentLocal
        : getLocalDatetimeNow(60),
    );
    setEditNotes(task.notes || "");
  };

  const handleSaveEdit = async (e: FormEvent) => {
    e.preventDefault();
    if (!editingTask || !editDueAt) return;

    if (!isNotPastDatetime(editDueAt)) {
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
        id: editingTask.id,
        dueAt: new Date(editDueAt).toISOString(),
        notes: editNotes.trim(),
      }).unwrap();

      dispatch(
        showNotification({
          type: "success",
          message: "Follow-up updated successfully.",
        }),
      );
      setEditingTask(null);
    } catch (err) {
      dispatch(
        showNotification({
          type: "error",
          message: getApiErrorMessage(err, "Failed to update follow-up."),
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
    } catch (err) {
      dispatch(
        showNotification({
          type: "error",
          message: getApiErrorMessage(
            err,
            "Failed to update follow-up status.",
          ),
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
              min={minDateTime}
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
                  new Date(task.dueAt).getTime() < nowMs);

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
                            ? "text-slate-400 line-through"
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
                    <div className="flex items-center gap-2 self-start sm:self-auto">
                      <button
                        type="button"
                        disabled={isUpdating || isSavingEdit}
                        onClick={() => openEditModal(task)}
                        className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-brand-300 hover:text-brand-700 disabled:opacity-50"
                      >
                        <CalendarClock className="h-3.5 w-3.5" />
                        <span>Edit</span>
                      </button>

                      <button
                        type="button"
                        disabled={isUpdating || isSavingEdit}
                        onClick={() => handleComplete(task.id)}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-100 disabled:opacity-50"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        <span>Mark Done</span>
                      </button>
                    </div>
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

      {/* Edit Modal */}
      {editingTask && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs"
            onClick={() => setEditingTask(null)}
          />
          <div className="relative z-10 w-full max-w-md overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
              <div>
                <h4 className="text-base font-bold text-slate-900">
                  Edit Follow-up
                </h4>
                <p className="text-xs text-slate-500">
                  Select a current or future date & time
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditingTask(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="space-y-4 p-5">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Date & Time *
                </label>
                <input
                  type="datetime-local"
                  required
                  dir="ltr"
                  min={minDateTime}
                  value={editDueAt}
                  onChange={(e) => setEditDueAt(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-brand-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Reminder Note
                </label>
                <textarea
                  rows={3}
                  maxLength={VALIDATION_LIMITS.NOTES_MAX}
                  value={editNotes}
                  onChange={(e) => setEditNotes(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-brand-600 focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 border-t border-slate-100 pt-3.5">
                <button
                  type="button"
                  onClick={() => setEditingTask(null)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSavingEdit || !editDueAt}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-4 py-2 text-xs font-semibold text-white hover:bg-brand-700 disabled:opacity-60"
                >
                  {isSavingEdit && (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  )}
                  <span>Save Changes</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
