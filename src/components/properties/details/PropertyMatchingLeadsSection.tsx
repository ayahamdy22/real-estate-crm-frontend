import { Link } from "react-router-dom";
import {
  Sparkles,
  Phone,
  MessageCircle,
  UserCheck,
  ExternalLink,
  Wallet,
  User,
  MapPin,
} from "lucide-react";
import {
  useGetMatchingLeadsForPropertyQuery,
  type PropertyMatchedLeadItem,
} from "../../../store/slices/matchingApiSlice";
import { LEAD_STATUS_CONFIG } from "../../../common/constants";
import { formatBudgetRange, extractArray } from "../../../common/utils";

interface PropertyMatchingLeadsSectionProps {
  propertyId: number;
  isAvailable: boolean;
  onQuickReserve?: (leadId: number) => void;
}

export default function PropertyMatchingLeadsSection({
  propertyId,
  isAvailable,
  onQuickReserve,
}: PropertyMatchingLeadsSectionProps) {
  const { data: response, isLoading } =
    useGetMatchingLeadsForPropertyQuery(propertyId);

  const items = extractArray<PropertyMatchedLeadItem>(response);
  const exactCount =
    response?.matchesCount ?? items.filter((i) => i.isExactMatch).length;
  const nearestCount =
    response?.nearestCount ?? items.filter((i) => !i.isExactMatch).length;

  return (
    <div className="space-y-3 rounded-2xl border border-brand-100 bg-brand-50/40 p-4">
      {/* Section Header */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-brand-600/10 text-brand-600">
            <Sparkles className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
              Smart Matching & Nearest Leads ({items.length})
            </h3>
            <p className="text-[11px] text-slate-500">
              {exactCount} strong match{exactCount === 1 ? "" : "es"} •{" "}
              {nearestCount} close candidate{nearestCount === 1 ? "" : "s"}
            </p>
          </div>
        </div>
      </div>

      {/* Content */}
      {isLoading ? (
        <div className="space-y-2">
          {[1, 2].map((n) => (
            <div
              key={n}
              className="h-20 animate-pulse rounded-xl border border-slate-100 bg-white/80"
            />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-200 bg-white/80 py-7 text-center">
          <p className="text-xs font-semibold text-slate-700">
            No matching or nearby leads found yet
          </p>
          <p className="mt-0.5 text-[11px] text-slate-400">
            New leads matching this unit's area, budget, or type will appear
            here automatically.
          </p>
        </div>
      ) : (
        <div className="max-h-72 space-y-2.5 overflow-y-auto pr-1">
          {items.map(({ lead, score, isExactMatch, reasons }) => {
            const stageCfg =
              LEAD_STATUS_CONFIG[
                lead.status as keyof typeof LEAD_STATUS_CONFIG
              ] || LEAD_STATUS_CONFIG.INQUIRY;

            const whatsappNumber = lead.phone
              .replace(/[^\d]/g, "")
              .replace(/^0/, "20");

            const areasLabel = lead.preferredAreas
              ?.map((pa) => pa.area?.name)
              .filter(Boolean)
              .join(", ");

            return (
              <div
                key={lead.id}
                className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200/90 bg-white p-3.5 shadow-2xs transition hover:border-brand-400 sm:flex-row sm:items-center"
              >
                <div className="min-w-0 space-y-1.5">
                  {/* Lead Name + Score Pill + Stage */}
                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      to={`/leads/${lead.id}`}
                      className="inline-flex items-center gap-1 text-sm font-bold text-slate-900 hover:text-brand-600"
                    >
                      <span>{lead.name}</span>
                      <ExternalLink className="h-3 w-3 text-slate-400" />
                    </Link>

                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                        isExactMatch
                          ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200"
                          : "bg-amber-50 text-amber-700 ring-1 ring-amber-200"
                      }`}
                    >
                      {Math.round(score)}% {isExactMatch ? "Match" : "Nearest"}
                    </span>

                    <span
                      className={`rounded-md border px-2 py-0.5 text-[10px] font-semibold ${stageCfg.badge}`}
                    >
                      {stageCfg.label}
                    </span>
                  </div>

                  {/* Budget, Preferred Areas & Agent */}
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-500">
                    <span className="inline-flex items-center gap-1 font-semibold text-slate-700">
                      <Wallet className="h-3 w-3 text-slate-400" />
                      {formatBudgetRange(lead.budgetMin, lead.budgetMax)}
                    </span>

                    {areasLabel && (
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3 w-3 text-slate-400" />
                        <span>{areasLabel}</span>
                      </span>
                    )}

                    {lead.owner?.name && (
                      <span className="inline-flex items-center gap-1 text-slate-400">
                        <User className="h-3 w-3" />
                        <span>{lead.owner.name}</span>
                      </span>
                    )}
                  </div>

                  {/* Match Reasons Tags */}
                  {reasons.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-0.5">
                      {reasons.map((reason, idx) => (
                        <span
                          key={idx}
                          className="rounded-md bg-brand-50 px-2 py-0.5 text-[10px] font-medium text-brand-700"
                        >
                          {reason}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {/* Quick Contact & Reserve Actions */}
                <div className="flex shrink-0 items-center gap-1.5 self-end sm:self-center">
                  <a
                    href={`tel:${lead.phone}`}
                    title={`Call ${lead.phone}`}
                    className="rounded-lg border border-slate-200 p-2 text-slate-600 transition hover:bg-slate-50 hover:text-slate-900"
                  >
                    <Phone className="h-3.5 w-3.5" />
                  </a>

                  <a
                    href={`https://wa.me/${whatsappNumber}`}
                    target="_blank"
                    rel="noreferrer"
                    title="Send on WhatsApp"
                    className="rounded-lg bg-emerald-50 p-2 text-emerald-700 transition hover:bg-emerald-100"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                  </a>

                  {isAvailable && onQuickReserve && (
                    <button
                      type="button"
                      onClick={() => onQuickReserve(lead.id)}
                      className="inline-flex items-center gap-1 rounded-lg bg-brand-600 px-3 py-1.5 text-[11px] font-semibold text-white shadow-2xs transition hover:bg-brand-700"
                    >
                      <UserCheck className="h-3.5 w-3.5" />
                      <span>Reserve</span>
                    </button>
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
