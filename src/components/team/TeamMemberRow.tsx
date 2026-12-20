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

/**
 * Column templates, shared by the header and every row so they always line up.
 *  - below md : separate cards (all data visible, no horizontal scroll)
 *  - md+      : Member | Role | Status | Leads | Last login | Actions
 *               Extra width is shared between columns by fr ratios, so the
 *               Member column never pushes the others far to the right.
 */
const gridMd = (actions: boolean) =>
  actions
    ? "md:grid-cols-[minmax(0,2.2fr)_minmax(8.5rem,1.2fr)_minmax(6rem,1fr)_minmax(4rem,0.7fr)_minmax(5.5rem,1fr)_4.75rem]"
    : "md:grid-cols-[minmax(0,2.2fr)_minmax(8.5rem,1.2fr)_minmax(6rem,1fr)_minmax(4rem,0.7fr)_minmax(5.5rem,1fr)]";

const grid2xl = (actions: boolean) =>
  actions
    ? "2xl:grid-cols-[minmax(0,2.4fr)_minmax(9rem,1.2fr)_minmax(7rem,1fr)_minmax(5rem,0.7fr)_minmax(7rem,1fr)_5.5rem]"
    : "2xl:grid-cols-[minmax(0,2.4fr)_minmax(9rem,1.2fr)_minmax(7rem,1fr)_minmax(5rem,0.7fr)_minmax(7rem,1fr)]";

export function TeamTableHeader({ showActions }: { showActions: boolean }) {
  return (
    <div
      role="row"
      className={`hidden items-center gap-x-3 border-b border-slate-200 bg-slate-50 px-4 py-3 text-xs font-medium text-slate-500 md:grid 2xl:gap-x-4 ${gridMd(
        showActions,
      )} ${grid2xl(showActions)}`}
    >
      <span role="columnheader">Member</span>

      <span role="columnheader">Role</span>
      <span role="columnheader">Status</span>

      <span role="columnheader">Leads</span>
      <span role="columnheader">Last login</span>

      {showActions && (
        <span role="columnheader" className="sr-only">
          Actions
        </span>
      )}
    </div>
  );
}

interface TeamMemberRowProps {
  member: TeamMember;
  isSelf: boolean;
  canEdit: boolean;
  canDelete: boolean;
  /** Render the actions cell (keeps columns aligned for managers) */
  showActions?: boolean;
  onEdit: (member: TeamMember) => void;
  onDelete: (member: TeamMember) => void;
  onToggleStatus: (member: TeamMember) => void;
}

const iconBtn =
  "inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-300";

export default function TeamMemberRow({
  member,
  isSelf,
  canEdit,
  canDelete,
  showActions = false,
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
      className={`inline-flex items-center gap-1.5 justify-self-start rounded-full border px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap ${st.badge} ${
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
      className={`inline-flex items-center gap-1 justify-self-start rounded-full border px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap ${ROLE_STYLES[member.role]}`}
    >
      <ShieldCheck className="h-3 w-3" aria-hidden="true" />
      {formatTeamLabel(member.role)}
    </span>
  );

  return (
    <div
      role="row"
      className={`grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-3.5 rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs transition md:rounded-none md:border-x-0 md:border-t-0 md:border-b md:border-slate-200/70 md:px-4 md:py-3.5 md:shadow-none md:last:border-b-0 md:hover:bg-slate-50/70 2xl:gap-x-4 ${gridMd(
        showActions,
      )} ${grid2xl(showActions)}`}
    >
      {/* Member: avatar, name, email, phone (phone sits under the email) */}
      <div
        role="cell"
        className="col-start-1 row-start-1 flex min-w-0 items-center gap-3"
      >
        <div
          aria-hidden="true"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand-50 text-sm font-bold text-brand-700 md:h-10 md:w-10"
        >
          {member.name.charAt(0).toUpperCase()}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex min-w-0 items-center gap-1.5">
            <p className="min-w-0 truncate font-semibold text-slate-900">
              {member.name}
            </p>
            {isSelf && (
              <span className="shrink-0 rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600">
                You
              </span>
            )}
          </div>

          <div className="mt-1 flex min-w-0 flex-col gap-y-1 text-xs text-slate-500 md:mt-0.5 md:gap-y-0.5">
            <span className="inline-flex max-w-full min-w-0 items-center gap-1.5">
              <Mail className="h-3 w-3 shrink-0" aria-hidden="true" />
              <span className="truncate">{member.email}</span>
            </span>
            {member.phone && (
              <a
                href={`tel:${member.phone}`}
                className="inline-flex max-w-full items-center gap-1.5 hover:text-slate-800"
              >
                <Phone className="h-3 w-3 shrink-0" aria-hidden="true" />
                <span dir="ltr" className="truncate">
                  {member.phone}
                </span>
              </a>
            )}
          </div>
        </div>
      </div>

      {/* Role + status: side by side on cards, separate columns from md */}
      <div
        role="presentation"
        className="col-span-2 flex flex-wrap items-center gap-2 md:contents"
      >
        {roleBadge}
        {statusBadge}
      </div>

      {/* Leads + last login: labelled footer on cards, own columns from md */}
      <div
        role="presentation"
        className="col-span-2 grid grid-cols-2 gap-3 border-t border-slate-100 pt-3.5 md:contents"
      >
        <div role="cell" className="min-w-0">
          <p className="text-[11px] text-slate-500 md:hidden">Assigned leads</p>
          <span className="mt-1 inline-flex items-center gap-1.5 rounded-md bg-slate-100 px-2.5 py-1 text-xs font-medium whitespace-nowrap text-slate-700 md:mt-0">
            <Users className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
            {member._count?.ownedLeads ?? 0}
            <span className="md:hidden">leads</span>
          </span>
        </div>

        <div role="cell" className="min-w-0">
          <p className="text-[11px] text-slate-500 md:hidden">Last login</p>
          <span className="mt-1 inline-flex items-center gap-1.5 py-1 text-xs whitespace-nowrap text-slate-600 md:mt-0 md:py-0 md:text-slate-500">
            <Clock className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
            {formatLastLogin(member.lastLoginAt)}
          </span>
        </div>
      </div>

      {/* Actions: top-right on cards, last column from md */}
      {showActions && (
        <div
          role="cell"
          className="col-start-2 row-start-1 flex justify-end md:col-auto md:row-auto"
        >
          {(canEdit || canDelete) && (
            <div className="inline-flex items-center gap-0.5">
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
          )}
        </div>
      )}
    </div>
  );
}
