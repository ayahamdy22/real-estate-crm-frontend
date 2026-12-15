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
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xs">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <th className="px-5 py-3.5">Client</th>
              <th className="px-4 py-3.5">Stage</th>
              <th className="px-4 py-3.5">Budget & Preferred Areas</th>
              <th className="px-4 py-3.5">Source</th>
              <th className="px-4 py-3.5">Owner</th>
              <th className="px-5 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {leads.map((lead) => {
              const statusStyle =
                LEAD_STATUS_CONFIG[lead.status] || LEAD_STATUS_CONFIG.INQUIRY;
              const areasText = lead.preferredAreas?.length
                ? lead.preferredAreas.map((pa) => pa.area.name).join(", ")
                : "Any Area";

              return (
                <tr
                  key={lead.id}
                  className="group transition hover:bg-slate-50/80"
                >
                  {/* Client Name & Phone */}
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-sm font-bold text-brand-700">
                        {lead.name.charAt(0).toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <Link
                          to={`/leads/${lead.id}`}
                          className="block truncate font-semibold text-slate-900 hover:text-brand-600"
                        >
                          {lead.name}
                        </Link>
                        <div className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-500">
                          <Phone className="h-3 w-3 text-slate-400" />
                          <span dir="ltr">{lead.phone}</span>
                        </div>
                      </div>
                    </div>
                  </td>

                  {/* Inline Quick Stage Switcher */}
                  <td className="px-4 py-4">
                    <select
                      aria-label={`Change status for ${lead.name}`}
                      value={lead.status}
                      onChange={(e) =>
                        onQuickStatusChange(
                          lead.id,
                          e.target.value as LeadStatus,
                        )
                      }
                      className={`rounded-full border px-3 py-1 text-xs font-semibold transition focus:outline-none ${statusStyle.badge}`}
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

                  {/* Budget & Areas */}
                  <td className="px-4 py-4">
                    <p className="text-xs font-semibold text-slate-800">
                      {formatBudget(lead.budgetMin, lead.budgetMax)}
                    </p>
                    <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-500">
                      <MapPin className="h-3 w-3 shrink-0 text-slate-400" />
                      <span className="truncate max-w-[180px]">
                        {areasText}
                      </span>
                    </p>
                  </td>

                  {/* Source */}
                  <td className="px-4 py-4">
                    <span className="inline-flex rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
                      {lead.source?.name || "Direct"}
                    </span>
                  </td>

                  {/* Owner */}
                  <td className="px-4 py-4 text-xs font-medium text-slate-600">
                    {lead.owner?.name || "Unassigned"}
                  </td>

                  {/* Actions */}
                  <td className="px-5 py-4 text-right">
                    <div className="inline-flex items-center justify-end gap-1">
                      <Link
                        to={`/leads/${lead.id}`}
                        title="View Profile & Smart Matches"
                        className="inline-flex items-center gap-1 rounded-lg bg-brand-50 px-2.5 py-1.5 text-xs font-semibold text-brand-700 transition hover:bg-brand-100"
                      >
                        <Sparkles className="h-3.5 w-3.5" />
                        <span className="hidden sm:inline">Profile</span>
                      </Link>
                      <button
                        type="button"
                        onClick={() => onEdit(lead)}
                        title="Edit Lead"
                        className="rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      {canDelete && (
                        <button
                          type="button"
                          onClick={() => onDelete(lead)}
                          title="Delete Lead"
                          className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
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
  );
}
