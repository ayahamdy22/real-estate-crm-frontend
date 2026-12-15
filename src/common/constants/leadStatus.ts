import { type LeadStatus } from "../../store/slices/leadsApiSlice";

export interface LeadStatusStyle {
  label: string;
  bar: string;
  badge: string;
  dot: string;
  activeTab: string;
}

export const LEAD_STATUS_CONFIG: Record<LeadStatus, LeadStatusStyle> = {
  INQUIRY: {
    label: "Inquiry",
    bar: "bg-sky-500",
    badge: "bg-sky-50 text-sky-700 border-sky-200",
    dot: "bg-sky-500",
    activeTab: "border-sky-500 bg-sky-50/80 text-sky-800",
  },
  QUALIFIED: {
    label: "Qualified",
    bar: "bg-brand-500",
    badge: "bg-brand-50 text-brand-700 border-brand-100",
    dot: "bg-brand-500",
    activeTab: "border-brand-600 bg-brand-50 text-brand-700",
  },
  SERIOUS: {
    label: "Serious",
    bar: "bg-indigo-500",
    badge: "bg-indigo-50 text-indigo-700 border-indigo-200",
    dot: "bg-indigo-500",
    activeTab: "border-indigo-500 bg-indigo-50/80 text-indigo-800",
  },
  VIEWING: {
    label: "Viewing",
    bar: "bg-violet-500",
    badge: "bg-violet-50 text-violet-700 border-violet-200",
    dot: "bg-violet-500",
    activeTab: "border-violet-500 bg-violet-50/80 text-violet-800",
  },
  NEGOTIATION: {
    label: "Negotiation",
    bar: "bg-amber-500",
    badge: "bg-amber-50 text-amber-700 border-amber-200",
    dot: "bg-amber-500",
    activeTab: "border-amber-500 bg-amber-50/80 text-amber-800",
  },
  WON: {
    label: "Won",
    bar: "bg-emerald-500",
    badge: "bg-emerald-50 text-emerald-700 border-emerald-200",
    dot: "bg-emerald-500",
    activeTab: "border-emerald-500 bg-emerald-50/80 text-emerald-800",
  },
  LOST: {
    label: "Lost",
    bar: "bg-rose-500",
    badge: "bg-rose-50 text-rose-700 border-rose-200",
    dot: "bg-rose-500",
    activeTab: "border-rose-500 bg-rose-50/80 text-rose-800",
  },
  ARCHIVED: {
    label: "Archived",
    bar: "bg-slate-400",
    badge: "bg-slate-100 text-slate-600 border-slate-200",
    dot: "bg-slate-400",
    activeTab: "border-slate-400 bg-slate-100 text-slate-700",
  },
};

export const LEAD_STAGES_ORDER = Object.keys(
  LEAD_STATUS_CONFIG,
) as LeadStatus[];
