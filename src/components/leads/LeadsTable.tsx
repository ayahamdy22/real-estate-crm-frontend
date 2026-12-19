import { Link } from "react-router-dom";
import { Phone, MapPin, Pencil, Trash2, Users, Sparkles } from "lucide-react";
import { type Lead, type LeadStatus } from "../../store/slices/leadsApiSlice";
import { LEAD_STATUS_CONFIG, LEAD_STAGES_ORDER } from "../../common/constants";

interface LeadsTableProps {
  leads: Lead[];
  canDelete: boolean;
  onQuickStatusChange: (leadId: number, newStatus: LeadStatus) => void;
  onEdit: (lead: Lead) => void;
  onDelete: (lead: Lead) => void;
}

const CARD_STYLE_BY_STATUS: Record<string, string> = {
  INQUIRY: "border-sky-200 border-l-4 border-l-sky-500 bg-sky-50/80",
  QUALIFIED: "border-indigo-200 border-l-4 border-l-indigo-500 bg-indigo-50/80",
  SERIOUS: "border-violet-200 border-l-4 border-l-violet-500 bg-violet-50/80",
  VIEWING: "border-cyan-200 border-l-4 border-l-cyan-500 bg-cyan-50/80",
  NEGOTIATION: "border-amber-200 border-l-4 border-l-amber-500 bg-amber-50/85",
  WON: "border-emerald-200 border-l-4 border-l-emerald-500 bg-emerald-50/85",
  LOST: "border-rose-200 border-l-4 border-l-rose-500 bg-rose-50/80",
  ARCHIVED: "border-slate-300 border-l-4 border-l-slate-400 bg-slate-100/80",
};

const ROW_STYLE_BY_STATUS: Record<string, string> = {
  INQUIRY: "border-l-4 border-l-sky-500 bg-sky-50/40 hover:bg-sky-50/80",
  QUALIFIED:
    "border-l-4 border-l-indigo-500 bg-indigo-50/40 hover:bg-indigo-50/80",
  SERIOUS:
    "border-l-4 border-l-violet-500 bg-violet-50/40 hover:bg-violet-50/80",
  VIEWING: "border-l-4 border-l-cyan-500 bg-cyan-50/40 hover:bg-cyan-50/80",
  NEGOTIATION:
    "border-l-4 border-l-amber-500 bg-amber-50/45 hover:bg-amber-50/85",
  WON: "border-l-4 border-l-emerald-500 bg-emerald-50/45 hover:bg-emerald-50/85",
  LOST: "border-l-4 border-l-rose-500 bg-rose-50/40 hover:bg-rose-50/80",
  ARCHIVED:
    "border-l-4 border-l-slate-400 bg-slate-50/70 hover:bg-slate-100/80",
};

export default function LeadsTable({
  leads,
  canDelete,
  onQuickStatusChange,
  onEdit,
  onDelete,
}: LeadsTableProps) {
  const formatBudget = (min?: number | null, max?: number | null) => {
    if (!min && !max) return "Not specified";
    const fmt = (n: number) =>
      n >= 1_000_000
        ? `${(n / 1_000_000).toFixed(1).replace(/\.0$/, "")}M`
        : `${Math.round(n / 1_000)}K`;
    if (min && max) return `${fmt(min)} - ${fmt(max)} EGP`;
    if (min) return `From ${fmt(min)} EGP`;
    return `Up to ${fmt(max!)} EGP`;
  };

  if (leads.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white py-16 text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 text-brand-600">
          <Users className="h-6 w-6" />
        </div>
        <h3 className="mt-4 text-base font-bold text-slate-900">
          No matching leads found
        </h3>
        <p className="mt-1 max-w-sm text-xs text-slate-500">
          Try clearing your active search filters or add a new lead to start
          tracking deals.
        </p>
      </div>
    );
  }

  return (
    <>
      {/* Mobile Cards */}
      <div className="space-y-3 md:hidden">
        {leads.map((lead) => {
          const statusStyle =
            LEAD_STATUS_CONFIG[lead.status] || LEAD_STATUS_CONFIG.INQUIRY;
          const cardStyle =
            CARD_STYLE_BY_STATUS[lead.status] ||
            "border-slate-200 border-l-4 border-l-slate-400 bg-white";
          const areasText = lead.preferredAreas?.length
            ? lead.preferredAreas.map((pa) => pa.area.name).join(", ")
            : "Any Area";

          return (
            <div
              key={lead.id}
              className={`rounded-2xl border p-4 shadow-2xs transition ${cardStyle}`}
            >
              <div className="flex items-start justify-between gap-2.5">
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-sm font-bold text-brand-700 shadow-2xs ring-1 ring-slate-200/80">
                    {lead.name.charAt(0).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <Link
                      to={`/leads/${lead.id}`}
                      className="block truncate font-bold text-slate-900 hover:text-brand-600"
                    >
                      {lead.name}
                    </Link>
                    <div className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-600">
                      <Phone className="h-3 w-3 shrink-0 text-slate-400" />
                      <span dir="ltr">{lead.phone}</span>
                    </div>
                  </div>
                </div>

                <select
                  aria-label={`Change status for ${lead.name}`}
                  value={lead.status}
                  onChange={(e) =>
                    onQuickStatusChange(lead.id, e.target.value as LeadStatus)
                  }
                  className={`shrink-0 rounded-full border px-2.5 py-1 text-[11px] font-semibold focus:outline-none ${statusStyle.badge}`}
                >
                  {LEAD_STAGES_ORDER.map((st) => (
                    <option
                      key={st}
                      value={st}
                      className="bg-white text-slate-900"
                    >
                      {LEAD_STATUS_CONFIG[st].label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="mt-3 grid grid-cols-2 gap-2 border-t border-slate-200/80 pt-3 text-xs">
                <div>
                  <p className="text-[11px] text-slate-500">Budget</p>
                  <p className="font-semibold text-slate-800">
                    {formatBudget(lead.budgetMin, lead.budgetMax)}
                  </p>
                </div>
                <div className="min-w-0">
                  <p className="text-[11px] text-slate-500">Areas</p>
                  <p className="truncate font-medium text-slate-700">
                    {areasText}
                  </p>
                </div>
              </div>

              <div className="mt-3 flex items-center justify-between border-t border-slate-200/80 pt-3">
                <div className="flex min-w-0 items-center gap-2 text-xs text-slate-600">
                  <span className="shrink-0 rounded-lg bg-white px-2 py-0.5 font-medium text-slate-700 ring-1 ring-slate-200/80">
                    {lead.source?.name || "Direct"}
                  </span>
                  <span className="truncate">
                    {lead.owner?.name || "Unassigned"}
                  </span>
                </div>

                <div className="flex shrink-0 items-center gap-1">
                  <Link
                    to={`/leads/${lead.id}`}
                    className="inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1.5 text-xs font-semibold text-brand-700 ring-1 ring-brand-200"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>Profile</span>
                  </Link>
                  <button
                    type="button"
                    onClick={() => onEdit(lead)}
                    title="Edit Lead"
                    className="rounded-lg p-1.5 text-slate-600 hover:bg-white hover:text-slate-900"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  {canDelete && (
                    <button
                      type="button"
                      onClick={() => onDelete(lead)}
                      title="Delete Lead"
                      className="rounded-lg p-1.5 text-slate-500 hover:bg-rose-100 hover:text-rose-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Desktop Table */}
      <div className="hidden overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xs md:block">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/90 text-xs font-semibold tracking-wider text-slate-500 uppercase">
                <th className="px-3 py-3 whitespace-nowrap xl:px-4">Client</th>
                <th className="px-3 py-3 whitespace-nowrap xl:px-4">Stage</th>
                <th className="px-3 py-3 whitespace-nowrap xl:px-4">
                  Budget &amp; Areas
                </th>
                <th className="px-3 py-3 whitespace-nowrap xl:px-4">Source</th>
                <th className="hidden px-3 py-3 whitespace-nowrap xl:table-cell xl:px-4">
                  Owner
                </th>
                <th className="px-3 py-3 text-right whitespace-nowrap xl:px-4">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/70">
              {leads.map((lead) => {
                const statusStyle =
                  LEAD_STATUS_CONFIG[lead.status] || LEAD_STATUS_CONFIG.INQUIRY;
                const rowStyle =
                  ROW_STYLE_BY_STATUS[lead.status] ||
                  "border-l-4 border-l-slate-300 bg-white hover:bg-slate-50";
                const areasText = lead.preferredAreas?.length
                  ? lead.preferredAreas.map((pa) => pa.area.name).join(", ")
                  : "Any Area";

                return (
                  <tr key={lead.id} className={`group transition ${rowStyle}`}>
                    <td className="px-3 py-3.5 xl:px-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-xs font-bold text-brand-700 shadow-2xs ring-1 ring-slate-200/80">
                          {lead.name.charAt(0).toUpperCase()}
                        </div>
                        <div className="min-w-0">
                          <Link
                            to={`/leads/${lead.id}`}
                            className="block truncate font-semibold text-slate-900 hover:text-brand-600"
                          >
                            {lead.name}
                          </Link>
                          <div className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-600">
                            <Phone className="h-3 w-3 shrink-0 text-slate-400" />
                            <span dir="ltr">{lead.phone}</span>
                          </div>
                        </div>
                      </div>
                    </td>

                    <td className="px-3 py-3.5 whitespace-nowrap xl:px-4">
                      <select
                        aria-label={`Change status for ${lead.name}`}
                        value={lead.status}
                        onChange={(e) =>
                          onQuickStatusChange(
                            lead.id,
                            e.target.value as LeadStatus,
                          )
                        }
                        className={`rounded-full border px-2.5 py-1 text-xs font-semibold transition focus:outline-none ${statusStyle.badge}`}
                      >
                        {LEAD_STAGES_ORDER.map((st) => (
                          <option
                            key={st}
                            value={st}
                            className="bg-white text-slate-900"
                          >
                            {LEAD_STATUS_CONFIG[st].label}
                          </option>
                        ))}
                      </select>
                    </td>

                    <td className="px-3 py-3.5 xl:px-4">
                      <p className="text-xs font-semibold whitespace-nowrap text-slate-800">
                        {formatBudget(lead.budgetMin, lead.budgetMax)}
                      </p>
                      <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-600">
                        <MapPin className="h-3 w-3 shrink-0 text-slate-400" />
                        <span className="max-w-[160px] truncate">
                          {areasText}
                        </span>
                      </p>
                    </td>

                    <td className="px-3 py-3.5 whitespace-nowrap xl:px-4">
                      <span className="inline-flex rounded-lg bg-white px-2.5 py-1 text-xs font-medium text-slate-700 ring-1 ring-slate-200/80">
                        {lead.source?.name || "Direct"}
                      </span>
                    </td>

                    <td className="hidden px-3 py-3.5 text-xs font-medium whitespace-nowrap text-slate-700 xl:table-cell xl:px-4">
                      {lead.owner?.name || "Unassigned"}
                    </td>

                    <td className="px-3 py-3.5 text-right whitespace-nowrap xl:px-4">
                      <div className="inline-flex items-center justify-end gap-1">
                        <Link
                          to={`/leads/${lead.id}`}
                          title="View Profile & Smart Matches"
                          className="inline-flex items-center gap-1 rounded-lg bg-white px-2 py-1.5 text-xs font-semibold text-brand-700 ring-1 ring-brand-200 transition hover:bg-brand-50"
                        >
                          <Sparkles className="h-3.5 w-3.5" />
                          <span className="hidden xl:inline">Profile</span>
                        </Link>
                        <button
                          type="button"
                          onClick={() => onEdit(lead)}
                          title="Edit Lead"
                          className="rounded-lg p-1.5 text-slate-600 transition hover:bg-white hover:text-slate-900"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        {canDelete && (
                          <button
                            type="button"
                            onClick={() => onDelete(lead)}
                            title="Delete Lead"
                            className="rounded-lg p-1.5 text-slate-500 transition hover:bg-rose-100 hover:text-rose-600"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
