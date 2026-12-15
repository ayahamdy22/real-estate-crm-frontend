import { useState, type FormEvent } from "react";
import {
  Sparkles,
  MapPin,
  BedDouble,
  Bath,
  Maximize2,
  Wand2,
  Loader2,
  Eye,
  CalendarPlus,
  BookmarkCheck,
  X,
} from "lucide-react";
import {
  useGetLeadMatchesQuery,
  useRunLeadMatchingMutation,
  useRecordPropertyInteractionMutation,
  type PropertyMatch,
} from "../../../store/slices/matchingApiSlice";
import { useCreateFollowUpMutation } from "../../../store/slices/followUpsApiSlice";
import {
  PROPERTY_TYPES_CONFIG,
  VALIDATION_LIMITS,
} from "../../../common/constants";
import { formatCompactPrice, extractArray } from "../../../common/utils";
import {
  getLocalDatetimeNow,
  isNotPastDatetime,
  getApiErrorMessage,
} from "../../../common/utils/followUpHelpers";
import { useAppDispatch } from "../../../store/store";
import { showNotification } from "../../../store/slices/uiSlice";
import { type Property } from "../../../store/slices/propertiesApiSlice";
import PropertyDetailsModal from "../../properties/details/PropertyDetailsModal";

interface LeadSmartMatchesTabProps {
  leadId: number;
}

interface TargetPropertyInfo {
  id: number;
  title: string;
  areaName?: string;
}

export default function LeadSmartMatchesTab({
  leadId,
}: LeadSmartMatchesTabProps) {
  const dispatch = useAppDispatch();

  const {
    data: matchesRes,
    isLoading,
    refetch,
  } = useGetLeadMatchesQuery(leadId);

  const [runMatching, { isLoading: isRunning }] = useRunLeadMatchingMutation();
  const [createFollowUp, { isLoading: isScheduling }] =
    useCreateFollowUpMutation();
  const [recordInteraction, { isLoading: isReserving }] =
    useRecordPropertyInteractionMutation();

  // Details popup state
  const [selectedPropertyForDetails, setSelectedPropertyForDetails] =
    useState<Property | null>(null);

  // Viewing modal state
  const [viewingTarget, setViewingTarget] = useState<TargetPropertyInfo | null>(
    null,
  );
  const [minDateTime, setMinDateTime] = useState(() => getLocalDatetimeNow());
  const [viewingDueAt, setViewingDueAt] = useState(() =>
    getLocalDatetimeNow(60),
  );
  const [viewingNotes, setViewingNotes] = useState("");

  // Reserve modal state
  const [reservingTarget, setReservingTarget] =
    useState<TargetPropertyInfo | null>(null);
  const [reserveNotes, setReserveNotes] = useState("");

  const matches = extractArray<PropertyMatch>(matchesRes);

  const handleRunMatching = async () => {
    try {
      const res = await runMatching(leadId).unwrap();
      const results = extractArray<PropertyMatch>(res);
      await refetch();
      dispatch(
        showNotification({
          type: "success",
          message: `Smart matching completed! Found ${results.length} matching properties.`,
        }),
      );
    } catch (err) {
      dispatch(
        showNotification({
          type: "error",
          message: getApiErrorMessage(err, "Failed to run property matching."),
        }),
      );
    }
  };

  const openViewingModal = (prop: TargetPropertyInfo) => {
    const minNow = getLocalDatetimeNow();
    setMinDateTime(minNow);
    setViewingTarget(prop);
    setViewingDueAt(getLocalDatetimeNow(60));
    setViewingNotes(
      `Site viewing: ${prop.title}${prop.areaName ? ` (${prop.areaName})` : ""}`,
    );
  };

  const handleScheduleViewing = async (e: FormEvent) => {
    e.preventDefault();
    if (!viewingTarget || !viewingDueAt) return;

    if (!isNotPastDatetime(viewingDueAt)) {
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
        dueAt: new Date(viewingDueAt).toISOString(),
        notes: viewingNotes.trim() || `Site viewing: ${viewingTarget.title}`,
      }).unwrap();

      dispatch(
        showNotification({
          type: "success",
          message: "Viewing follow-up scheduled successfully.",
        }),
      );
      setViewingTarget(null);
    } catch (err) {
      dispatch(
        showNotification({
          type: "error",
          message: getApiErrorMessage(err, "Failed to schedule viewing."),
        }),
      );
    }
  };

  const openReserveModal = (prop: TargetPropertyInfo) => {
    setReservingTarget(prop);
    setReserveNotes("");
  };

  const handleConfirmReserve = async (e: FormEvent) => {
    e.preventDefault();
    if (!reservingTarget) return;

    try {
      await recordInteraction({
        leadId,
        propertyId: reservingTarget.id,
        type: "RESERVED",
        ...(reserveNotes.trim() && { notes: reserveNotes.trim() }),
      }).unwrap();

      await refetch();
      dispatch(
        showNotification({
          type: "success",
          message: `Reserved "${reservingTarget.title}" for this lead.`,
        }),
      );
      setReservingTarget(null);
    } catch (err) {
      dispatch(
        showNotification({
          type: "error",
          message: getApiErrorMessage(err, "Failed to reserve property."),
        }),
      );
    }
  };

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {[1, 2, 3, 4].map((n) => (
          <div
            key={n}
            className="h-48 animate-pulse rounded-2xl border border-slate-200 bg-white"
          />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Header Banner */}
      <div className="flex flex-col justify-between gap-3 rounded-2xl border border-brand-100 bg-brand-50/60 px-5 py-3.5 sm:flex-row sm:items-center">
        <div className="flex items-center gap-2.5">
          <Sparkles className="h-5 w-5 shrink-0 text-brand-600" />
          <div>
            <h3 className="text-sm font-bold text-slate-900">
              Smart Property Recommendations ({matches.length})
            </h3>
            <p className="text-xs text-slate-600">
              Ranked by budget, preferred areas, property type, and bedrooms
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleRunMatching}
          disabled={isRunning}
          className="inline-flex items-center gap-1.5 self-start rounded-xl bg-brand-600 px-3.5 py-2 text-xs font-semibold text-white shadow-2xs transition hover:bg-brand-700 disabled:opacity-60 sm:self-auto"
        >
          {isRunning ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <Wand2 className="h-3.5 w-3.5" />
          )}
          <span>{isRunning ? "Matching..." : "Run Smart Match"}</span>
        </button>
      </div>

      {/* Matches Grid */}
      {matches.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white py-14 text-center">
          <p className="text-sm font-bold text-slate-800">
            No matching properties found yet
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Click &quot;Run Smart Match&quot; to scan available inventory
            against this client&apos;s preferences.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {matches.map((match) => {
            const prop = match.property;
            if (!prop) return null;

            const isAvailable = prop.status === "AVAILABLE";

            return (
              <div
                key={match.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs transition hover:border-brand-500/40 hover:shadow-md"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="rounded-lg bg-brand-50 px-2.5 py-1 text-[11px] font-bold text-brand-700">
                        {PROPERTY_TYPES_CONFIG[prop.propertyType]?.label ||
                          prop.propertyType}
                      </span>

                      {prop.status && prop.status !== "AVAILABLE" && (
                        <span className="rounded-lg bg-amber-50 px-2.5 py-1 text-[11px] font-bold text-amber-700">
                          {prop.status}
                        </span>
                      )}
                    </div>

                    {match.score !== undefined && match.score !== null && (
                      <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-700">
                        {Math.round(Number(match.score))}% Match
                      </span>
                    )}
                  </div>

                  <h4 className="mt-3 text-base font-bold text-slate-900">
                    {prop.title}
                  </h4>

                  <p className="mt-1 flex items-center gap-1 text-xs text-slate-500">
                    <MapPin className="h-3.5 w-3.5 text-slate-400" />
                    <span>{prop.area?.name || "Location specified"}</span>
                  </p>

                  {match.reason && (
                    <p className="mt-2 line-clamp-2 rounded-lg bg-slate-50 px-2.5 py-1.5 text-[11px] font-medium text-slate-600">
                      {match.reason}
                    </p>
                  )}
                </div>

                <div className="mt-4 space-y-3 border-t border-slate-100 pt-3.5">
                  <div className="flex items-center justify-between">
                    <p className="text-base font-extrabold text-brand-600">
                      {formatCompactPrice(prop.price)}
                    </p>

                    <div className="flex items-center gap-3 text-xs font-medium text-slate-600">
                      {prop.bedrooms != null && (
                        <span className="inline-flex items-center gap-1">
                          <BedDouble className="h-3.5 w-3.5 text-slate-400" />
                          {prop.bedrooms}
                        </span>
                      )}
                      {prop.bathrooms != null && (
                        <span className="inline-flex items-center gap-1">
                          <Bath className="h-3.5 w-3.5 text-slate-400" />
                          {prop.bathrooms}
                        </span>
                      )}
                      {prop.sizeSqm != null && (
                        <span className="inline-flex items-center gap-1">
                          <Maximize2 className="h-3.5 w-3.5 text-slate-400" />
                          {prop.sizeSqm} m²
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Quick Actions */}
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() =>
                        setSelectedPropertyForDetails(prop as Property)
                      }
                      className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      <span>Details</span>
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        openViewingModal({
                          id: prop.id,
                          title: prop.title,
                          areaName: prop.area?.name,
                        })
                      }
                      className="inline-flex items-center gap-1 rounded-xl border border-brand-200 bg-brand-50/60 px-3 py-1.5 text-xs font-semibold text-brand-700 transition hover:bg-brand-100/70"
                    >
                      <CalendarPlus className="h-3.5 w-3.5" />
                      <span>Schedule Viewing</span>
                    </button>

                    {isAvailable && (
                      <button
                        type="button"
                        onClick={() =>
                          openReserveModal({
                            id: prop.id,
                            title: prop.title,
                            areaName: prop.area?.name,
                          })
                        }
                        className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-emerald-700"
                      >
                        <BookmarkCheck className="h-3.5 w-3.5" />
                        <span>Reserve</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Property Details Popup */}
      {selectedPropertyForDetails && (
        <PropertyDetailsModal
          property={selectedPropertyForDetails}
          canManage={false}
          onClose={() => {
            setSelectedPropertyForDetails(null);
            void refetch();
          }}
          onEdit={() => {
            setSelectedPropertyForDetails(null);
          }}
        />
      )}

      {/* Schedule Viewing Modal */}
      {viewingTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs"
            onClick={() => setViewingTarget(null)}
          />
          <div className="relative z-10 w-full max-w-md overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
              <div>
                <h4 className="text-base font-bold text-slate-900">
                  Schedule Viewing
                </h4>
                <p className="text-xs text-slate-500">{viewingTarget.title}</p>
              </div>
              <button
                type="button"
                onClick={() => setViewingTarget(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleScheduleViewing} className="space-y-4 p-5">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Viewing Date & Time *
                </label>
                <input
                  type="datetime-local"
                  required
                  dir="ltr"
                  min={minDateTime}
                  value={viewingDueAt}
                  onChange={(e) => setViewingDueAt(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-brand-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Notes
                </label>
                <input
                  type="text"
                  maxLength={VALIDATION_LIMITS.NOTES_MAX}
                  value={viewingNotes}
                  onChange={(e) => setViewingNotes(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-brand-600 focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 border-t border-slate-100 pt-3.5">
                <button
                  type="button"
                  onClick={() => setViewingTarget(null)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isScheduling || !viewingDueAt}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-4 py-2 text-xs font-semibold text-white hover:bg-brand-700 disabled:opacity-60"
                >
                  {isScheduling && (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  )}
                  <span>Confirm Viewing</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Reserve Property Modal */}
      {reservingTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs"
            onClick={() => setReservingTarget(null)}
          />
          <div className="relative z-10 w-full max-w-md overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
              <div>
                <h4 className="text-base font-bold text-slate-900">
                  Reserve Property
                </h4>
                <p className="text-xs text-slate-500">
                  {reservingTarget.title}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setReservingTarget(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleConfirmReserve} className="space-y-4 p-5">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Reservation Notes (Optional)
                </label>
                <input
                  type="text"
                  maxLength={VALIDATION_LIMITS.NOTES_MAX}
                  value={reserveNotes}
                  onChange={(e) => setReserveNotes(e.target.value)}
                  placeholder="e.g. Client agreed on terms, holding unit"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-brand-600 focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 border-t border-slate-100 pt-3.5">
                <button
                  type="button"
                  onClick={() => setReservingTarget(null)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isReserving}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
                >
                  {isReserving && (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  )}
                  <span>Confirm Reservation</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
