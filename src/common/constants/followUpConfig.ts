import { type FollowUpStatus } from "../../store/slices/followUpsApiSlice";

export interface FollowUpStatusStyle {
  label: string;
  badge: string;
  dot: string;
  activeTab: string;
}

export const FOLLOW_UP_STATUS_CONFIG: Record<
  FollowUpStatus,
  FollowUpStatusStyle
> = {
  OVERDUE: {
    label: "Overdue",
    badge: "bg-rose-50 text-rose-700 border-rose-200",
    dot: "bg-rose-500",
    activeTab: "border-rose-500 bg-rose-50/80 text-rose-800",
  },
  PENDING: {
    label: "Pending",
    badge: "bg-amber-50 text-amber-700 border-amber-200",
    dot: "bg-amber-500",
    activeTab: "border-amber-500 bg-amber-50/80 text-amber-800",
  },
  COMPLETED: {
    label: "Completed",
    badge: "bg-emerald-50 text-emerald-700 border-emerald-200",
    dot: "bg-emerald-500",
    activeTab: "border-emerald-500 bg-emerald-50/80 text-emerald-800",
  },
  CANCELLED: {
    label: "Cancelled",
    badge: "bg-slate-100 text-slate-600 border-slate-200",
    dot: "bg-slate-400",
    activeTab: "border-slate-400 bg-slate-100 text-slate-700",
  },
};

export const FOLLOW_UP_STATUS_ORDER: FollowUpStatus[] = [
  "OVERDUE",
  "PENDING",
  "COMPLETED",
  "CANCELLED",
];
