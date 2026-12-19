import {
  Users,
  Mail,
  Phone,
  Pencil,
  Trash2,
  ShieldCheck,
  Clock,
} from "lucide-react";
import { type TeamMember } from "../../store/slices/usersApiSlice";
import {
  ROLE_STYLES,
  STATUS_STYLES,
  formatTeamLabel,
  formatLastLogin,
} from "./teamConstants";

interface TeamMemberRowProps {
  member: TeamMember;
  variant: "card" | "row";
  isSelf: boolean;
  canEdit: boolean;
  canDelete: boolean;
  onEdit: (member: TeamMember) => void;
  onDelete: (member: TeamMember) => void;
  onToggleStatus: (member: TeamMember) => void;
}

const iconBtn =
  "inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-300";

export default function TeamMemberRow({
  member,
  variant,
  isSelf,
  canEdit,
  canDelete,
  onEdit,
  onDelete,
  onToggleStatus,
}: TeamMemberRowProps) {
  const st = STATUS_STYLES[member.status];

  const statusBadge = (
    <button
      type="button"
      disabled={!canDelete}
      onClick={() => canDelete && onToggleStatus(member)}
      title={canDelete ? "Click to toggle Active / Suspended" : undefined}
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${st.badge} ${
        canDelete
          ? "transition hover:opacity-80 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-300"
          : "cursor-default"
      }`}
    >
      <span
        aria-hidden="true"
        className={`h-1.5 w-1.5 rounded-full ${st.dot}`}
      />
      <span>{formatTeamLabel(member.status)}</span>
    </button>
  );

  const roleBadge = (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${ROLE_STYLES[member.role]}`}
    >
      <ShieldCheck className="h-3 w-3" aria-hidden="true" />
      {formatTeamLabel(member.role)}
    </span>
  );

  const actions = (canEdit || canDelete) && (
    <div className="inline-flex shrink-0 items-center gap-1">
      {canEdit && (
        <button
          type="button"
          onClick={() => onEdit(member)}
          title="Edit member"
          aria-label={`Edit ${member.name}`}
          className={iconBtn}
        >
          <Pencil className="h-4 w-4" aria-hidden="true" />
        </button>
      )}
      {canDelete && (
        <button
          type="button"
          onClick={() => onDelete(member)}
          title="Remove member"
          aria-label={`Remove ${member.name}`}
          className={`${iconBtn} hover:bg-rose-50 hover:text-rose-600`}
        >
          <Trash2 className="h-4 w-4" aria-hidden="true" />
        </button>
      )}
    </div>
  );

  const meta = (
    <div className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-slate-500">
      <span className="inline-flex items-center gap-1 truncate">
        <Mail className="h-3 w-3 shrink-0" aria-hidden="true" />
        <span className="truncate">{member.email}</span>
      </span>
      {member.phone && (
        <a
          href={`tel:${member.phone}`}
          className="inline-flex items-center gap-1 hover:text-slate-800"
        >
          <Phone className="h-3 w-3 shrink-0" aria-hidden="true" />
          <span dir="ltr">{member.phone}</span>
        </a>
      )}
    </div>
  );

  if (variant === "card") {
    return (
      <article className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-50 text-sm font-bold text-brand-700">
            {member.name.charAt(0).toUpperCase()}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <p className="truncate font-semibold text-slate-900">
                {member.name}
              </p>
              {isSelf && (
                <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600">
                  You
                </span>
              )}
            </div>
            {meta}
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          {roleBadge}
          {statusBadge}
        </div>

        <div className="mt-3 flex items-center justify-between gap-2 border-t border-slate-100 pt-3 text-xs text-slate-500">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="inline-flex items-center gap-1">
              <Users className="h-3.5 w-3.5" aria-hidden="true" />
              {member._count?.ownedLeads ?? 0} leads
            </span>
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              {formatLastLogin(member.lastLoginAt)}
            </span>
          </div>
          {actions}
        </div>
      </article>
    );
  }

  return (
    <tr className="transition hover:bg-slate-50/70">
      <td className="px-4 py-3.5">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-50 text-sm font-bold text-brand-700">
            {member.name.charAt(0).toUpperCase()}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <p className="max-w-[200px] truncate font-semibold text-slate-900">
                {member.name}
              </p>
              {isSelf && (
                <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600">
                  You
                </span>
              )}
            </div>
            {meta}
          </div>
        </div>
      </td>
      <td className="px-4 py-3.5 whitespace-nowrap">{roleBadge}</td>
      <td className="px-4 py-3.5 whitespace-nowrap">{statusBadge}</td>
      <td className="px-4 py-3.5 whitespace-nowrap">
        <span className="inline-flex items-center gap-1.5 rounded-md bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
          <Users className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
          {member._count?.ownedLeads ?? 0} leads
        </span>
      </td>
      <td className="px-4 py-3.5 text-xs whitespace-nowrap text-slate-500">
        <span className="inline-flex items-center gap-1.5">
          <Clock className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
          {formatLastLogin(member.lastLoginAt)}
        </span>
      </td>
      {(canEdit || canDelete) && (
        <td className="px-4 py-3.5 text-right whitespace-nowrap">{actions}</td>
      )}
    </tr>
  );
}
