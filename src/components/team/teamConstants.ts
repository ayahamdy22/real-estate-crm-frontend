import { type UserRole } from "../../store/slices/authSlice";
import { type UserStatus } from "../../store/slices/usersApiSlice";

export const ROLE_STYLES: Record<UserRole, string> = {
  OWNER: "bg-purple-50 text-purple-700 border-purple-200",
  ADMIN: "bg-brand-50 text-brand-700 border-brand-200",
  SALES_MANAGER: "bg-amber-50 text-amber-700 border-amber-200",
  SALES_AGENT: "bg-slate-100 text-slate-700 border-slate-200",
};

export const STATUS_STYLES: Record<UserStatus, { badge: string; dot: string }> =
  {
    ACTIVE: {
      badge: "bg-emerald-50 text-emerald-700 border-emerald-200",
      dot: "bg-emerald-500",
    },
    INACTIVE: {
      badge: "bg-slate-100 text-slate-600 border-slate-200",
      dot: "bg-slate-400",
    },
    SUSPENDED: {
      badge: "bg-rose-50 text-rose-700 border-rose-200",
      dot: "bg-rose-500",
    },
  };

export const formatTeamLabel = (v: string) =>
  v.charAt(0) + v.slice(1).toLowerCase().replace(/_/g, " ");

export const formatLastLogin = (v?: string | null) =>
  v ? new Date(v).toLocaleDateString() : "Never";
