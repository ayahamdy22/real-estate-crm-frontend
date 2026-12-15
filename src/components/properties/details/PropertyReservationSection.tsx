import { useState, useEffect } from "react";
import {
  UserCheck,
  Phone,
  User,
  Calendar,
  BookmarkCheck,
  RotateCcw,
  Loader2,
} from "lucide-react";
import { type Property } from "../../../store/slices/propertiesApiSlice";
import {
  useRecordPropertyInteractionMutation,
  useReleasePropertyReservationMutation,
} from "../../../store/slices/matchingApiSlice";
import { useGetLeadsQuery } from "../../../store/slices/leadsApiSlice";

interface PropertyReservationSectionProps {
  property: Property;
  preselectedLeadId?: number | null;
}

export default function PropertyReservationSection({
  property,
  preselectedLeadId,
}: PropertyReservationSectionProps) {
  const [isReserveFormOpen, setIsReserveFormOpen] = useState(false);
  const [selectedLeadId, setSelectedLeadId] = useState<string>("");
  const [notes, setNotes] = useState("");
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const [prevPreselectedId, setPrevPreselectedId] = useState<
    number | null | undefined
  >(preselectedLeadId);

  if (preselectedLeadId !== prevPreselectedId) {
    setPrevPreselectedId(preselectedLeadId);
    if (preselectedLeadId && property.status === "AVAILABLE") {
      setFeedback(null);
      setSelectedLeadId(String(preselectedLeadId));
      setIsReserveFormOpen(true);
    }
  }

  const { data: leadsRes, isLoading: isLoadingLeads } = useGetLeadsQuery(
    { page: 1, limit: 100 },
    { skip: !isReserveFormOpen || property.status !== "AVAILABLE" },
  );

  const [recordInteraction, { isLoading: isReserving }] =
    useRecordPropertyInteractionMutation();
  const [releaseReservation, { isLoading: isReleasing }] =
    useReleasePropertyReservationMutation();

  const latestReservation = property.interactions?.[0];
  const reservedLead = latestReservation?.lead;
  const reservedByUser = latestReservation?.user;

  const handleReserveSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);

    if (!selectedLeadId) {
      setFeedback({ type: "error", message: "Please select a lead first." });
      return;
    }

    try {
      await recordInteraction({
        leadId: Number(selectedLeadId),
        propertyId: property.id,
        type: "RESERVED",
        ...(notes.trim() ? { notes: notes.trim() } : {}),
      }).unwrap();

      setSelectedLeadId("");
      setNotes("");
      setIsReserveFormOpen(false);
      setFeedback({
        type: "success",
        message: "Property reserved successfully.",
      });
    } catch (err: any) {
      setFeedback({
        type: "error",
        message: err?.data?.message || "Failed to reserve property.",
      });
    }
  };

  const handleReleaseReservation = async () => {
    setFeedback(null);

    try {
      await releaseReservation({
        propertyId: property.id,
        ...(notes.trim() ? { notes: notes.trim() } : {}),
      }).unwrap();

      setNotes("");
      setFeedback({
        type: "success",
        message: "Reservation released. Property is now AVAILABLE.",
      });
    } catch (err: any) {
      setFeedback({
        type: "error",
        message: err?.data?.message || "Failed to release reservation.",
      });
    }
  };

  const leads = leadsRes?.data || [];

  return (
    <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <BookmarkCheck className="h-4 w-4 text-brand-600" />
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
            Reservation Status & Lead
          </h3>
        </div>

        {property.status === "AVAILABLE" && !isReserveFormOpen && (
          <button
            type="button"
            onClick={() => {
              setFeedback(null);
              setIsReserveFormOpen(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-brand-700"
          >
            <UserCheck className="h-3.5 w-3.5" />
            <span>Reserve for Lead</span>
          </button>
        )}
      </div>

      {feedback && (
        <div
          className={`mt-3 rounded-xl border px-3 py-2 text-xs font-medium ${
            feedback.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-700"
              : "border-rose-200 bg-rose-50 text-rose-700"
          }`}
        >
          {feedback.message}
        </div>
      )}

      {/* Reserved State */}
      {property.status === "RESERVED" && (
        <div className="mt-3 space-y-3 rounded-xl border border-amber-200 bg-amber-50/80 p-3.5">
          {reservedLead ? (
            <div className="space-y-1.5 text-xs text-amber-950">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-sm font-bold text-amber-900">
                  <UserCheck className="h-4 w-4 text-amber-600" />
                  <span>{reservedLead.name}</span>
                </span>

                {reservedLead.phone && (
                  <span className="inline-flex items-center gap-1 font-semibold text-amber-800">
                    <Phone className="h-3.5 w-3.5" />
                    <span dir="ltr">{reservedLead.phone}</span>
                  </span>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-amber-800/90">
                {reservedByUser?.name && (
                  <span className="inline-flex items-center gap-1">
                    <User className="h-3 w-3" />
                    <span>By: {reservedByUser.name}</span>
                  </span>
                )}
                {latestReservation?.createdAt && (
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="h-3 w-3" />
                    <span>
                      {new Date(
                        latestReservation.createdAt,
                      ).toLocaleDateString()}
                    </span>
                  </span>
                )}
              </div>

              {latestReservation?.notes && (
                <p className="pt-1 text-xs text-amber-900/90">
                  Note: {latestReservation.notes}
                </p>
              )}
            </div>
          ) : (
            <p className="text-xs font-medium text-amber-900">
              This property is currently marked as RESERVED.
            </p>
          )}

          <div className="flex flex-col gap-2 border-t border-amber-200/80 pt-3 sm:flex-row sm:items-center">
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Optional release note..."
              className="flex-1 rounded-xl border border-amber-200 bg-white px-3 py-1.5 text-xs text-slate-800 placeholder-slate-400 focus:border-amber-500 focus:outline-none"
            />
            <button
              type="button"
              disabled={isReleasing}
              onClick={handleReleaseReservation}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-amber-600 px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-amber-700 disabled:opacity-60"
            >
              {isReleasing ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <RotateCcw className="h-3.5 w-3.5" />
              )}
              <span>Release Reservation</span>
            </button>
          </div>
        </div>
      )}

      {/* Available State - Reserve Form */}
      {property.status === "AVAILABLE" && isReserveFormOpen && (
        <form
          onSubmit={handleReserveSubmit}
          className="mt-3 space-y-3 rounded-xl border border-slate-200 bg-white p-3.5"
        >
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Select Lead
            </label>
            <select
              value={selectedLeadId}
              onChange={(e) => setSelectedLeadId(e.target.value)}
              disabled={isLoadingLeads}
              className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3 py-2 text-xs font-medium text-slate-800 focus:border-brand-600 focus:bg-white focus:outline-none"
            >
              <option value="">
                {isLoadingLeads ? "Loading leads..." : "Choose a lead..."}
              </option>
              {leads.map((lead) => (
                <option key={lead.id} value={lead.id}>
                  {lead.name} ({lead.phone})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Reservation Notes (Optional)
            </label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. Down payment scheduled for Sunday"
              className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3 py-2 text-xs text-slate-800 placeholder-slate-400 focus:border-brand-600 focus:bg-white focus:outline-none"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={() => {
                setIsReserveFormOpen(false);
                setFeedback(null);
              }}
              className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isReserving}
              className="inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-4 py-1.5 text-xs font-semibold text-white transition hover:bg-brand-700 disabled:opacity-60"
            >
              {isReserving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              <span>Confirm Reservation</span>
            </button>
          </div>
        </form>
      )}

      {property.status !== "AVAILABLE" && property.status !== "RESERVED" && (
        <p className="mt-2 text-xs text-slate-500">
          Property status is currently <strong>{property.status}</strong>.
        </p>
      )}
    </div>
  );
}
