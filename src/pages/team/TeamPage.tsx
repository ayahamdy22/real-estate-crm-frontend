import { useEffect, useState } from "react";
import {
  UserPlus,
  Search,
  X,
  Users,
  Mail,
  Phone,
  Pencil,
  Trash2,
  ShieldCheck,
  Clock,
  RotateCcw,
} from "lucide-react";
import {
  useGetUsersQuery,
  useUpdateUserMutation,
  useDeleteUserMutation,
  type TeamMember,
  type UserStatus,
} from "../../store/slices/usersApiSlice";
import { type UserRole } from "../../store/slices/authSlice";
import { useAppDispatch, useAppSelector } from "../../store/store";
import { showNotification } from "../../store/slices/uiSlice";
import PaginationBar from "../../common/ui/PaginationBar";
import TeamMemberFormModal from "../../components/team/TeamMemberFormModal";

const ROLE_BADGE_STYLES: Record<UserRole, string> = {
  OWNER: "bg-purple-50 text-purple-700 border-purple-200",
  ADMIN: "bg-brand-50 text-brand-700 border-brand-200",
  SALES_MANAGER: "bg-amber-50 text-amber-700 border-amber-200",
  SALES_AGENT: "bg-slate-100 text-slate-700 border-slate-200",
};

const STATUS_BADGE_STYLES: Record<UserStatus, string> = {
  ACTIVE: "bg-emerald-50 text-emerald-700 border-emerald-200",
  INACTIVE: "bg-slate-100 text-slate-600 border-slate-200",
  SUSPENDED: "bg-rose-50 text-rose-700 border-rose-200",
};

const STATUS_DOT: Record<UserStatus, string> = {
  ACTIVE: "bg-emerald-500",
  INACTIVE: "bg-slate-400",
  SUSPENDED: "bg-rose-500",
};

const formatLabel = (value: string) =>
  value.charAt(0) + value.slice(1).toLowerCase().replace(/_/g, " ");

const selectClass =
  "h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700 shadow-2xs focus:border-brand-600 focus:ring-2 focus:ring-brand-100 focus:outline-none";

const iconBtn =
  "inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 transition focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-300";

function StatusBadge({
  member,
  onToggle,
}: {
  member: TeamMember;
  /** When provided, the badge becomes a button that toggles the status */
  onToggle?: (member: TeamMember) => void;
}) {
  const content = (
    <>
      <span
        aria-hidden="true"
        className={`h-1.5 w-1.5 rounded-full ${STATUS_DOT[member.status]}`}
      />
      <span>{formatLabel(member.status)}</span>
    </>
  );
  const base = `inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
    STATUS_BADGE_STYLES[member.status]
  }`;

  return onToggle ? (
    <button
      type="button"
      onClick={() => onToggle(member)}
      title="Click to toggle Active / Suspended"
      className={`${base} transition hover:opacity-80 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-300`}
    >
      {content}
    </button>
  ) : (
    <span className={base}>{content}</span>
  );
}

function RoleBadge({ role }: { role: UserRole }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${ROLE_BADGE_STYLES[role]}`}
    >
      <ShieldCheck className="h-3 w-3" aria-hidden="true" />
      <span>{formatLabel(role)}</span>
    </span>
  );
}

export default function TeamPage() {
  const dispatch = useAppDispatch();
  const { user: currentUser } = useAppSelector((state) => state.auth);

  const canManageTeam =
    currentUser?.role === "OWNER" || currentUser?.role === "ADMIN";

  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<UserRole | "">("");
  const [statusFilter, setStatusFilter] = useState<UserStatus | "">("");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingMember, setEditingMember] = useState<TeamMember | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
      setPage(1);
    }, 350);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const {
    data: usersRes,
    isLoading,
    isFetching,
  } = useGetUsersQuery({
    page,
    limit: 10,
    ...(debouncedSearch && { name: debouncedSearch }),
    ...(roleFilter && { role: roleFilter }),
    ...(statusFilter && { status: statusFilter }),
  });

  const [updateUser] = useUpdateUserMutation();
  const [deleteUser] = useDeleteUserMutation();

  const members = usersRes?.data || [];
  const totalPages = usersRes?.totalPages || 1;
  const totalCount = usersRes?.total || 0;

  const hasActiveFilters = Boolean(
    debouncedSearch || roleFilter || statusFilter,
  );

  const handleResetFilters = () => {
    setSearchInput("");
    setDebouncedSearch("");
    setRoleFilter("");
    setStatusFilter("");
    setPage(1);
  };

  const canModifyMember = (member: TeamMember) => {
    if (!canManageTeam) return false;
    if (member.role === "OWNER" && currentUser?.role !== "OWNER") return false;
    return true;
  };

  const openCreate = () => {
    setEditingMember(null);
    setIsModalOpen(true);
  };

  const openEdit = (member: TeamMember) => {
    setEditingMember(member);
    setIsModalOpen(true);
  };

  const handleQuickStatusToggle = async (member: TeamMember) => {
    const nextStatus: UserStatus =
      member.status === "ACTIVE" ? "SUSPENDED" : "ACTIVE";

    try {
      await updateUser({ id: member.id, status: nextStatus }).unwrap();
      dispatch(
        showNotification({
          type: "success",
          message: `${member.name}'s status changed to ${nextStatus}.`,
        }),
      );
    } catch (err: unknown) {
      const msg =
        (err as { data?: { message?: string } })?.data?.message ||
        "Failed to update member status.";
      dispatch(showNotification({ type: "error", message: msg }));
    }
  };

  const handleDelete = async (member: TeamMember) => {
    if (
      !window.confirm(
        `Are you sure you want to remove "${member.name}" from the team? Their account will be deactivated.`,
      )
    ) {
      return;
    }

    try {
      await deleteUser(member.id).unwrap();
      dispatch(
        showNotification({
          type: "success",
          message: `${member.name} has been removed from the team.`,
        }),
      );
    } catch (err: unknown) {
      const msg =
        (err as { data?: { message?: string } })?.data?.message ||
        "Failed to remove team member.";
      dispatch(showNotification({ type: "error", message: msg }));
    }
  };

  const formatLastLogin = (value?: string | null) =>
    value ? new Date(value).toLocaleDateString() : "Never";

  return (
    <div className="mx-auto w-full max-w-7xl space-y-5 sm:space-y-6">
      {/* Header: title + Add */}
      <header className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
              Team &amp; roles
            </h1>
            <span className="rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-semibold text-brand-700 tabular-nums">
              {totalCount} {totalCount === 1 ? "member" : "members"}
            </span>
          </div>
          <p className="mt-1 max-w-2xl text-sm text-slate-500">
            Manage sales agents, managers, role permissions, and account access.
          </p>
        </div>

        {canManageTeam && (
          <button
            type="button"
            onClick={openCreate}
            aria-label="Add member"
            className="inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-xl bg-brand-600 px-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-300 focus-visible:ring-offset-2 sm:px-4"
          >
            <UserPlus className="h-4 w-4" aria-hidden="true" />
            <span className="sm:hidden">Add</span>
            <span className="hidden sm:inline">Add member</span>
          </button>
        )}
      </header>

      {/* Toolbar: search, then role + status */}
      <div className="grid grid-cols-2 gap-2 sm:flex sm:items-center sm:gap-3">
        <div className="relative col-span-2 min-w-0 sm:flex-1">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search by name"
            aria-label="Search team members by name"
            className="h-11 w-full rounded-xl border border-slate-200 bg-white pr-9 pl-10 text-sm text-slate-900 shadow-2xs placeholder-slate-400 focus:border-brand-600 focus:ring-2 focus:ring-brand-100 focus:outline-none [&::-webkit-search-cancel-button]:hidden"
          />
          {searchInput && (
            <button
              type="button"
              onClick={() => setSearchInput("")}
              aria-label="Clear search"
              className="absolute top-1/2 right-2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
        </div>

        <select
          aria-label="Filter by role"
          value={roleFilter}
          onChange={(e) => {
            setRoleFilter(e.target.value as UserRole | "");
            setPage(1);
          }}
          className={`${selectClass} sm:w-44 sm:shrink-0`}
        >
          <option value="">All roles</option>
          <option value="OWNER">Owner</option>
          <option value="ADMIN">Admin</option>
          <option value="SALES_MANAGER">Sales manager</option>
          <option value="SALES_AGENT">Sales agent</option>
        </select>

        <select
          aria-label="Filter by status"
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value as UserStatus | "");
            setPage(1);
          }}
          className={`${selectClass} sm:w-44 sm:shrink-0`}
        >
          <option value="">All statuses</option>
          <option value="ACTIVE">Active</option>
          <option value="INACTIVE">Inactive</option>
          <option value="SUSPENDED">Suspended</option>
        </select>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={handleResetFilters}
            className="col-span-2 inline-flex h-11 shrink-0 items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 text-sm font-semibold text-slate-600 shadow-2xs transition hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-300"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>Reset</span>
          </button>
        )}
      </div>

      {/* Content */}
      {isLoading ? (
        <div className="space-y-3" aria-busy="true">
          {[1, 2, 3, 4].map((n) => (
            <div
              key={n}
              className="h-24 animate-pulse rounded-2xl border border-slate-200 bg-white"
            />
          ))}
        </div>
      ) : members.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-4 py-14 text-center sm:py-16">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 text-brand-600">
            <Users className="h-6 w-6" aria-hidden="true" />
          </div>
          <h3 className="mt-4 text-base font-semibold text-slate-900">
            {hasActiveFilters ? "No matching members" : "No team members yet"}
          </h3>
          <p className="mt-1 max-w-sm text-sm text-slate-500">
            {hasActiveFilters
              ? "Try a different name, role, or status."
              : "Start building your sales team by adding your first member."}
          </p>
          {hasActiveFilters ? (
            <button
              type="button"
              onClick={handleResetFilters}
              className="mt-5 inline-flex min-h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>Reset filters</span>
            </button>
          ) : (
            canManageTeam && (
              <button
                type="button"
                onClick={openCreate}
                className="mt-5 inline-flex min-h-10 items-center gap-2 rounded-xl bg-brand-600 px-4 text-sm font-semibold text-white transition hover:bg-brand-700"
              >
                <UserPlus className="h-4 w-4" aria-hidden="true" />
                <span>Add member</span>
              </button>
            )
          )}
        </div>
      ) : (
        <div
          aria-live="polite"
          className={isFetching ? "opacity-60 transition-opacity" : ""}
        >
          {/* Mobile cards */}
          <div className="space-y-3 md:hidden">
            {members.map((member) => {
              const isSelf = member.id === currentUser?.id;
              const editable = canModifyMember(member);
              const deletable = editable && !isSelf && member.role !== "OWNER";

              return (
                <article
                  key={member.id}
                  className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs"
                >
                  <div className="flex items-start gap-3">
                    <div
                      aria-hidden="true"
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-50 text-sm font-bold text-brand-700"
                    >
                      {member.name.charAt(0).toUpperCase()}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <p className="truncate font-semibold text-slate-900">
                          {member.name}
                        </p>
                        {isSelf && (
                          <span className="shrink-0 rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600">
                            You
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-500">
                        <Mail className="h-3 w-3 shrink-0" aria-hidden="true" />
                        <span className="truncate">{member.email}</span>
                      </p>
                      {member.phone && (
                        <a
                          href={`tel:${member.phone}`}
                          className="mt-0.5 inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-800"
                        >
                          <Phone
                            className="h-3 w-3 shrink-0"
                            aria-hidden="true"
                          />
                          <span dir="ltr">{member.phone}</span>
                        </a>
                      )}
                    </div>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <RoleBadge role={member.role} />
                    <StatusBadge
                      member={member}
                      onToggle={deletable ? handleQuickStatusToggle : undefined}
                    />
                  </div>

                  <div className="mt-3 flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
                    <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
                      <span className="inline-flex items-center gap-1">
                        <Users className="h-3.5 w-3.5" aria-hidden="true" />
                        {member._count?.ownedLeads ?? 0} leads
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                        {formatLastLogin(member.lastLoginAt)}
                      </span>
                    </div>

                    {canManageTeam && (
                      <div className="flex shrink-0 items-center gap-1">
                        {editable && (
                          <button
                            type="button"
                            onClick={() => openEdit(member)}
                            aria-label={`Edit ${member.name}`}
                            className={`${iconBtn} hover:bg-slate-100 hover:text-slate-900`}
                          >
                            <Pencil className="h-4 w-4" aria-hidden="true" />
                          </button>
                        )}
                        {deletable && (
                          <button
                            type="button"
                            onClick={() => handleDelete(member)}
                            aria-label={`Remove ${member.name}`}
                            className={`${iconBtn} hover:bg-rose-50 hover:text-rose-600`}
                          >
                            <Trash2 className="h-4 w-4" aria-hidden="true" />
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>

          {/* Desktop table */}
          <div className="hidden overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xs md:block">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-500">
                    <th scope="col" className="px-4 py-3 whitespace-nowrap">
                      Member
                    </th>
                    <th scope="col" className="px-4 py-3 whitespace-nowrap">
                      Role
                    </th>
                    <th scope="col" className="px-4 py-3 whitespace-nowrap">
                      Status
                    </th>
                    <th scope="col" className="px-4 py-3 whitespace-nowrap">
                      Assigned leads
                    </th>
                    <th scope="col" className="px-4 py-3 whitespace-nowrap">
                      Last login
                    </th>
                    {canManageTeam && (
                      <th
                        scope="col"
                        className="px-4 py-3 text-right whitespace-nowrap"
                      >
                        <span className="sr-only">Actions</span>
                      </th>
                    )}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {members.map((member) => {
                    const isSelf = member.id === currentUser?.id;
                    const editable = canModifyMember(member);
                    const deletable =
                      editable && !isSelf && member.role !== "OWNER";

                    return (
                      <tr
                        key={member.id}
                        className="transition hover:bg-slate-50/70"
                      >
                        <td className="px-4 py-3.5">
                          <div className="flex items-center gap-3">
                            <div
                              aria-hidden="true"
                              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-50 text-sm font-bold text-brand-700"
                            >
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
                              <div className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-slate-500">
                                <span className="inline-flex items-center gap-1">
                                  <Mail
                                    className="h-3 w-3"
                                    aria-hidden="true"
                                  />
                                  <span>{member.email}</span>
                                </span>
                                {member.phone && (
                                  <span className="inline-flex items-center gap-1">
                                    <Phone
                                      className="h-3 w-3"
                                      aria-hidden="true"
                                    />
                                    <span dir="ltr">{member.phone}</span>
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                        </td>

                        <td className="px-4 py-3.5 whitespace-nowrap">
                          <RoleBadge role={member.role} />
                        </td>

                        <td className="px-4 py-3.5 whitespace-nowrap">
                          <StatusBadge
                            member={member}
                            onToggle={
                              deletable ? handleQuickStatusToggle : undefined
                            }
                          />
                        </td>

                        <td className="px-4 py-3.5 whitespace-nowrap">
                          <span className="inline-flex items-center gap-1.5 rounded-md bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
                            <Users
                              className="h-3.5 w-3.5 text-slate-500"
                              aria-hidden="true"
                            />
                            {member._count?.ownedLeads ?? 0} leads
                          </span>
                        </td>

                        <td className="px-4 py-3.5 text-xs whitespace-nowrap text-slate-500">
                          <span className="inline-flex items-center gap-1.5">
                            <Clock
                              className="h-3.5 w-3.5 text-slate-400"
                              aria-hidden="true"
                            />
                            {formatLastLogin(member.lastLoginAt)}
                          </span>
                        </td>

                        {canManageTeam && (
                          <td className="px-4 py-3.5 text-right whitespace-nowrap">
                            <div className="inline-flex items-center justify-end gap-1">
                              {editable && (
                                <button
                                  type="button"
                                  onClick={() => openEdit(member)}
                                  title="Edit member"
                                  aria-label={`Edit ${member.name}`}
                                  className={`${iconBtn} hover:bg-slate-100 hover:text-slate-900`}
                                >
                                  <Pencil
                                    className="h-4 w-4"
                                    aria-hidden="true"
                                  />
                                </button>
                              )}
                              {deletable && (
                                <button
                                  type="button"
                                  onClick={() => handleDelete(member)}
                                  title="Remove member"
                                  aria-label={`Remove ${member.name}`}
                                  className={`${iconBtn} hover:bg-rose-50 hover:text-rose-600`}
                                >
                                  <Trash2
                                    className="h-4 w-4"
                                    aria-hidden="true"
                                  />
                                </button>
                              )}
                            </div>
                          </td>
                        )}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      <PaginationBar
        page={page}
        totalPages={totalPages}
        totalCount={totalCount}
        itemLabel="members"
        onPageChange={setPage}
      />

      <TeamMemberFormModal
        key={
          isModalOpen
            ? `member-${editingMember?.id ?? "create"}`
            : "member-closed"
        }
        isOpen={isModalOpen}
        editingMember={editingMember}
        currentUserRole={currentUser?.role}
        isSelf={editingMember?.id === currentUser?.id}
        onClose={() => setIsModalOpen(false)}
      />
    </div>
  );
}
