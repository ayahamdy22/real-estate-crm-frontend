import { BookmarkCheck, MapPin, User, Calendar } from "lucide-react";
import { useGetLeadPropertyInteractionsQuery } from "../../../store/slices/matchingApiSlice";
import { formatCompactPrice, formatDateTime } from "../../../common/utils";

interface LeadPropertyInteractionsTabProps {
  leadId: number;
}

export default function LeadPropertyInteractionsTab({
  leadId,
}: LeadPropertyInteractionsTabProps) {
  const { data: items = [], isLoading } =
    useGetLeadPropertyInteractionsQuery(leadId);

  if (isLoading) {
    return (
      <div className="space-y-3">
        {[1, 2].map((n) => (
          <div
            key={n}
            className="h-24 animate-pulse rounded-2xl border border-slate-200 bg-white"
          />
        ))}
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs">
      <h3 className="mb-4 text-sm font-bold text-slate-900">
        Property Interactions & Reservations ({items.length})
      </h3>

      {items.length === 0 ? (
        <p className="py-8 text-center text-xs text-slate-400">
          No property reservations or property interactions recorded for this
          lead yet.
        </p>
      ) : (
        <div className="space-y-3.5">
          {items.map((item) => {
            const isReserved = item.type === "RESERVED";
            const prop = item.property;

            return (
              <div
                key={item.id}
                className={`rounded-xl border p-4 ${
                  isReserved
                    ? "border-amber-200 bg-amber-50/60"
                    : "border-slate-100 bg-slate-50/50"
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <BookmarkCheck
                      className={`h-4 w-4 ${
                        isReserved ? "text-amber-600" : "text-brand-600"
                      }`}
                    />
                    <span className="text-sm font-bold text-slate-900">
                      {prop?.title || `Property #${item.propertyId}`}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                        isReserved
                          ? "bg-amber-100 text-amber-800"
                          : "bg-slate-200/80 text-slate-700"
                      }`}
                    >
                      {item.type}
                    </span>
                  </div>

                  {prop?.price !== undefined && (
                    <span className="text-sm font-extrabold text-brand-600">
                      {formatCompactPrice(prop.price)}
                    </span>
                  )}
                </div>

                {item.notes && (
                  <p className="mt-2 text-xs text-slate-700">{item.notes}</p>
                )}

                <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-slate-500">
                  {item.user?.name && (
                    <span className="inline-flex items-center gap-1">
                      <User className="h-3 w-3" />
                      <span>By: {item.user.name}</span>
                    </span>
                  )}
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="h-3 w-3" />
                    <span>{formatDateTime(item.createdAt)}</span>
                  </span>
                  {prop?.status && (
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3 w-3" />
                      <span>Unit Status: {prop.status}</span>
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
