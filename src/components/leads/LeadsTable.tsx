import { Link } from "react-router-dom";
import { Phone, MapPin, Pencil, Trash2, Users, Sparkles } from "lucide-react";
import { type Lead, type LeadStatus } from "../../store/slices/leadsApiSlice";
import { LEAD_STATUS_CONFIG, LEAD_STAGES_ORDER } from "../../common/constants";
import { useState } from "react";
import ConfirmDialog from "../../common/ui/ConfirmDialog";

interface LeadsTableProps {
  leads: Lead[];
  canDelete: boolean;
  onQuickStatusChange: (leadId: number, newStatus: LeadStatus) => void;
  onEdit: (lead: Lead) => void;
  onDelete: (lead: Lead) => void;
}

const formatBudget = (min?: number | null, max?: number | null) => {
  if (!min && !max) return "Not specified";
  const fmt = (n: number) =>
    n >= 1_000_000
      ? `${(n / 1_000_000).toFixed(1).replace(/\.0$/, "")}M`
      : `${Math.round(n / 1_000)}K`;
  if (min && max) return `${fmt(min)} – ${fmt(max)} EGP`;
  if (min) return `From ${fmt(min)} EGP`;
  return `Up to ${fmt(max!)} EGP`;
};

function StageSelect({
  lead,
  onChange,
  className = "",
}: {
  lead: Lead;
  onChange: (leadId: number, status: LeadStatus) => void;
  className?: string;
}) {
  const cfg = LEAD_STATUS_CONFIG[lead.status] || LEAD_STATUS_CONFIG.INQUIRY;
  return (
    <select
      aria-label={`Change stage for ${lead.name}`}
      value={lead.status}
      onChange={(e) => onChange(lead.id, e.target.value as LeadStatus)}
      className={`cursor-pointer rounded-full border px-2.5 py-1 text-xs font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-300 ${cfg.badge} ${className}`}
    >
      {LEAD_STAGES_ORDER.map((st) => (
        <option key={st} value={st} className="bg-white text-slate-900">
          {LEAD_STATUS_CONFIG[st].label}
        </option>
      ))}
    </select>
  );
}

function Avatar({ name, size }: { name: string; size: "sm" | "md" }) {
  return (
    <div
      aria-hidden="true"
      className={`flex shrink-0 items-center justify-center rounded-full bg-brand-50 font-bold text-brand-700 ${
        size === "md" ? "h-10 w-10 text-sm" : "h-9 w-9 text-xs"
      }`}
    >
      {name.charAt(0).toUpperCase()}
    </div>
  );
}

const iconBtn =
  "inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 transition focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-300";

export default function LeadsTable({
  leads,
  canDelete,
  onQuickStatusChange,
  onEdit,
  onDelete,
}: LeadsTableProps) {
  const [pendingDelete, setPendingDelete] = useState<Lead | null>(null);
  if (leads.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-4 py-14 text-center sm:py-16">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 text-brand-600">
          <Users className="h-6 w-6" aria-hidden="true" />
        </div>
        <h3 className="mt-4 text-base font-semibold text-slate-900">
          No matching leads
        </h3>
        <p className="mt-1 max-w-sm text-sm text-slate-500">
          Try a different search or stage, or add a new lead to start tracking
          deals.
        </p>
      </div>
    );
  }

  return (
    <>
      {/* Mobile cards */}
      <div className="space-y-3 md:hidden">
        {leads.map((lead) => {
          const cfg =
            LEAD_STATUS_CONFIG[lead.status] || LEAD_STATUS_CONFIG.INQUIRY;
          const areasText = lead.preferredAreas?.length
            ? lead.preferredAreas.map((pa) => pa.area.name).join(", ")
            : "Any area";

          return (
            <article
              key={lead.id}
              className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-4 ps-5 shadow-2xs"
            >
              <span
                aria-hidden="true"
                className={`absolute inset-y-0 start-0 w-1 ${cfg.dot}`}
              />

              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                  <Avatar name={lead.name} size="md" />
                  <div className="min-w-0">
                    <Link
                      to={`/leads/${lead.id}`}
                      className="block truncate font-semibold text-slate-900 hover:text-brand-600"
                    >
                      {lead.name}
                    </Link>
                    <a
                      href={`tel:${lead.phone}`}
                      className="mt-0.5 inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-800"
                    >
                      <Phone className="h-3 w-3 shrink-0" aria-hidden="true" />
                      <span dir="ltr">{lead.phone}</span>
                    </a>
                  </div>
                </div>

                <StageSelect
                  lead={lead}
                  onChange={onQuickStatusChange}
                  className="shrink-0"
                />
              </div>

              <dl className="mt-3 grid grid-cols-2 gap-3 border-t border-slate-100 pt-3 text-xs">
                <div className="min-w-0">
                  <dt className="text-slate-500">Budget</dt>
                  <dd className="mt-0.5 font-semibold text-slate-900">
                    {formatBudget(lead.budgetMin, lead.budgetMax)}
                  </dd>
                </div>
                <div className="min-w-0">
                  <dt className="text-slate-500">Areas</dt>
                  <dd className="mt-0.5 truncate font-medium text-slate-700">
                    {areasText}
                  </dd>
                </div>
              </dl>

              <div className="mt-3 flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
                <div className="flex min-w-0 items-center gap-2 text-xs text-slate-500">
                  <span className="shrink-0 rounded-md bg-slate-100 px-2 py-0.5 font-medium text-slate-700">
                    {lead.source?.name || "Direct"}
                  </span>
                  <span className="truncate">
                    {lead.owner?.name || "Unassigned"}
                  </span>
                </div>

                <div className="flex shrink-0 items-center gap-1">
                  <Link
                    to={`/leads/${lead.id}`}
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-brand-200 bg-brand-50/50 px-3 text-xs font-semibold text-brand-700 transition hover:bg-brand-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-300"
                  >
                    <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Profile</span>
                  </Link>
                  <button
                    type="button"
                    onClick={() => onEdit(lead)}
                    aria-label={`Edit ${lead.name}`}
                    className={`${iconBtn} hover:bg-slate-100 hover:text-slate-900`}
                  >
                    <Pencil className="h-4 w-4" aria-hidden="true" />
                  </button>
                  {canDelete && (
                    <button
                      type="button"
                      onClick={() => setPendingDelete(lead)}
                      aria-label={`Delete ${lead.name}`}
                      className={`${iconBtn} hover:bg-rose-50 hover:text-rose-600`}
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {/* Desktop table */}
      <div className="hidden overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xs md:block">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-500">
                <th scope="col" className="px-4 py-3 whitespace-nowrap">
                  Client
                </th>
                <th scope="col" className="px-4 py-3 whitespace-nowrap">
                  Stage
                </th>
                <th scope="col" className="px-4 py-3 whitespace-nowrap">
                  Budget &amp; areas
                </th>
                <th scope="col" className="px-4 py-3 whitespace-nowrap">
                  Source
                </th>
                <th
                  scope="col"
                  className="hidden px-4 py-3 whitespace-nowrap xl:table-cell"
                >
                  Owner
                </th>
                <th
                  scope="col"
                  className="px-4 py-3 text-right whitespace-nowrap"
                >
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {leads.map((lead) => {
                const areasText = lead.preferredAreas?.length
                  ? lead.preferredAreas.map((pa) => pa.area.name).join(", ")
                  : "Any area";

                return (
                  <tr key={lead.id} className="transition hover:bg-slate-50/70">
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-3">
                        <Avatar name={lead.name} size="sm" />
                        <div className="min-w-0">
                          <Link
                            to={`/leads/${lead.id}`}
                            className="block max-w-[200px] truncate font-semibold text-slate-900 hover:text-brand-600"
                          >
                            {lead.name}
                          </Link>
                          <a
                            href={`tel:${lead.phone}`}
                            className="mt-0.5 inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-800"
                          >
                            <Phone
                              className="h-3 w-3 shrink-0"
                              aria-hidden="true"
                            />
                            <span dir="ltr">{lead.phone}</span>
                          </a>
                        </div>
                      </div>
                    </td>

                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <StageSelect lead={lead} onChange={onQuickStatusChange} />
                    </td>

                    <td className="px-4 py-3.5">
                      <p className="text-xs font-semibold whitespace-nowrap text-slate-900">
                        {formatBudget(lead.budgetMin, lead.budgetMax)}
                      </p>
                      <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-500">
                        <MapPin
                          className="h-3 w-3 shrink-0"
                          aria-hidden="true"
                        />
                        <span className="max-w-[160px] truncate">
                          {areasText}
                        </span>
                      </p>
                    </td>

                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <span className="inline-flex rounded-md bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
                        {lead.source?.name || "Direct"}
                      </span>
                    </td>

                    <td className="hidden px-4 py-3.5 text-xs font-medium whitespace-nowrap text-slate-700 xl:table-cell">
                      {lead.owner?.name || "Unassigned"}
                    </td>

                    <td className="px-4 py-3.5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center justify-end gap-1">
                        <Link
                          to={`/leads/${lead.id}`}
                          title="View profile & smart matches"
                          className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-brand-200 bg-brand-50/50 px-2.5 text-xs font-semibold text-brand-700 transition hover:bg-brand-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-300"
                        >
                          <Sparkles
                            className="h-3.5 w-3.5"
                            aria-hidden="true"
                          />
                          <span className="hidden xl:inline">Profile</span>
                        </Link>
                        <button
                          type="button"
                          onClick={() => onEdit(lead)}
                          title="Edit lead"
                          aria-label={`Edit ${lead.name}`}
                          className={`${iconBtn} hover:bg-slate-100 hover:text-slate-900`}
                        >
                          <Pencil className="h-4 w-4" aria-hidden="true" />
                        </button>
                        {canDelete && (
                          <button
                            type="button"
                            onClick={() => setPendingDelete(lead)}
                            title="Delete lead"
                            aria-label={`Delete ${lead.name}`}
                            className={`${iconBtn} hover:bg-rose-50 hover:text-rose-600`}
                          >
                            <Trash2 className="h-4 w-4" aria-hidden="true" />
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
      <ConfirmDialog
        isOpen={Boolean(pendingDelete)}
        title="Delete lead"
        description={
          pendingDelete
            ? `Are you sure you want to delete "${pendingDelete.name}"? This action cannot be undone.`
            : ""
        }
        confirmLabel="Delete lead"
        onCancel={() => setPendingDelete(null)}
        onConfirm={() => {
          if (!pendingDelete) return;
          const target = pendingDelete;
          setPendingDelete(null);
          onDelete(target);
        }}
      />
    </>
  );
}
