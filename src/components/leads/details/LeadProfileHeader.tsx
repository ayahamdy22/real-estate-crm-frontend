import { Link } from "react-router-dom";
import {
  ArrowLeft,
  Phone,
  Mail,
  MapPin,
  Home,
  BedDouble,
  Wallet,
  UserCheck,
  Pencil,
  MessageCircle,
} from "lucide-react";
import {
  type Lead,
  type LeadStatus,
} from "../../../store/slices/leadsApiSlice";
import {
  LEAD_STATUS_CONFIG,
  LEAD_STAGES_ORDER,
  PROPERTY_TYPES_CONFIG,
} from "../../../common/constants";
import { formatBudgetRange } from "../../../common/utils/formatters";

interface LeadProfileHeaderProps {
  lead: Lead;
  onStatusChange: (status: LeadStatus) => void;
  onEdit: () => void;
}

export default function LeadProfileHeader({
  lead,
  onStatusChange,
  onEdit,
}: LeadProfileHeaderProps) {
  const statusStyle =
    LEAD_STATUS_CONFIG[lead.status] || LEAD_STATUS_CONFIG.INQUIRY;

  const whatsappNumber = lead.phone.replace(/[^\d]/g, "").replace(/^0/, "20");

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs">
      {/* Top Bar */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/leads"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 transition hover:text-brand-600"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Leads Pipeline</span>
        </Link>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            aria-label="Change lead pipeline stage"
            value={lead.status}
            onChange={(e) => onStatusChange(e.target.value as LeadStatus)}
            className={`rounded-xl border px-3.5 py-2 text-xs font-bold transition focus:outline-none ${statusStyle.badge}`}
          >
            {LEAD_STAGES_ORDER.map((st) => (
              <option key={st} value={st} className="bg-white text-slate-900">
                Stage: {LEAD_STATUS_CONFIG[st].label}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={onEdit}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            <Pencil className="h-3.5 w-3.5" />
            <span>Edit Profile</span>
          </button>
        </div>
      </div>

      {/* Main Identity */}
      <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
        <div className="flex items-start gap-4">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-brand-600 text-xl font-bold text-white shadow-sm">
            {lead.name.charAt(0).toUpperCase()}
          </div>

          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-xl font-bold text-slate-900 sm:text-2xl">
                {lead.name}
              </h1>
              {lead.source && (
                <span className="rounded-lg bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-600">
                  {lead.source.name}
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600">
              <a
                href={`tel:${lead.phone}`}
                className="inline-flex items-center gap-1.5 font-medium hover:text-brand-600"
              >
                <Phone className="h-3.5 w-3.5 text-slate-400" />
                <span dir="ltr">{lead.phone}</span>
              </a>

              <a
                href={`https://wa.me/${whatsappNumber}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2 py-0.5 font-semibold text-emerald-700 hover:bg-emerald-100"
              >
                <MessageCircle className="h-3 w-3" />
                <span>WhatsApp</span>
              </a>

              {lead.email && (
                <a
                  href={`mailto:${lead.email}`}
                  className="inline-flex items-center gap-1.5 hover:text-brand-600"
                >
                  <Mail className="h-3.5 w-3.5 text-slate-400" />
                  <span dir="ltr">{lead.email}</span>
                </a>
              )}

              <span className="inline-flex items-center gap-1.5 text-slate-500">
                <UserCheck className="h-3.5 w-3.5 text-brand-600" />
                <span>Owner: {lead.owner?.name || "Unassigned"}</span>
              </span>
            </div>
          </div>
        </div>

        {/* Key Preferences Summary Pills */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:shrink-0">
          <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3">
            <p className="flex items-center gap-1 text-[11px] font-medium text-slate-400">
              <Wallet className="h-3 w-3" />
              <span>Budget</span>
            </p>
            <p className="mt-1 text-xs font-bold text-slate-900">
              {formatBudgetRange(lead.budgetMin, lead.budgetMax)}
            </p>
          </div>

          <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3">
            <p className="flex items-center gap-1 text-[11px] font-medium text-slate-400">
              <Home className="h-3 w-3" />
              <span>Property Type</span>
            </p>
            <p className="mt-1 text-xs font-bold text-slate-900">
              {lead.propertyType
                ? PROPERTY_TYPES_CONFIG[lead.propertyType]?.label ||
                  lead.propertyType
                : "Any Type"}
            </p>
          </div>

          <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3">
            <p className="flex items-center gap-1 text-[11px] font-medium text-slate-400">
              <BedDouble className="h-3 w-3" />
              <span>Min Bedrooms</span>
            </p>
            <p className="mt-1 text-xs font-bold text-slate-900">
              {lead.bedroomsMin ? `${lead.bedroomsMin}+ Beds` : "Any"}
            </p>
          </div>

          <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3">
            <p className="flex items-center gap-1 text-[11px] font-medium text-slate-400">
              <MapPin className="h-3 w-3" />
              <span>Areas</span>
            </p>
            <p className="mt-1 truncate text-xs font-bold text-slate-900">
              {lead.preferredAreas?.length
                ? lead.preferredAreas.map((pa) => pa.area.name).join(", ")
                : "Any Area"}
            </p>
          </div>
        </div>
      </div>

      {lead.notes && (
        <div className="mt-4 rounded-xl border border-slate-100 bg-slate-50/60 px-4 py-3 text-xs text-slate-600">
          <span className="font-semibold text-slate-800">Requirements: </span>
          {lead.notes}
        </div>
      )}
    </div>
  );
}
