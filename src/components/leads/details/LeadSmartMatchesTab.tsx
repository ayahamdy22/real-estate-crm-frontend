import {
  Sparkles,
  MapPin,
  BedDouble,
  Bath,
  Maximize2,
  Wand2,
  Loader2,
} from "lucide-react";
import {
  useGetLeadMatchesQuery,
  useRunLeadMatchingMutation,
  type PropertyMatch,
} from "../../../store/slices/matchingApiSlice";
import { PROPERTY_TYPES_CONFIG } from "../../../constants";
import { formatCompactPrice, extractArray } from "../../../utils";
import { useAppDispatch } from "../../../store/store";
import { showNotification } from "../../../store/slices/uiSlice";

interface LeadSmartMatchesTabProps {
  leadId: number;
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
    } catch {
      dispatch(
        showNotification({
          type: "error",
          message: "Failed to run property matching.",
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
            className="h-44 animate-pulse rounded-2xl border border-slate-200 bg-white"
          />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-4">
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

      {matches.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white py-14 text-center">
          <p className="text-sm font-bold text-slate-800">
            No matching properties found yet
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Click "Run Smart Match" to scan available inventory against this
            client's preferences.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {matches.map((match) => {
            const prop = match.property;
            if (!prop) return null;

            return (
              <div
                key={match.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs transition hover:border-brand-500/40 hover:shadow-md"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <span className="rounded-lg bg-brand-50 px-2.5 py-1 text-[11px] font-bold text-brand-700">
                      {PROPERTY_TYPES_CONFIG[prop.propertyType]?.label ||
                        prop.propertyType}
                    </span>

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

                <div className="mt-4 border-t border-slate-100 pt-3.5">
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
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
