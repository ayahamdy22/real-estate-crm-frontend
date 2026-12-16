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

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              Team & Roles
            </h1>
            <span className="rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-bold text-brand-700">
              {totalCount} Members
            </span>
          </div>
          <p className="mt-1 text-sm text-slate-500">
            Manage sales agents, managers, role permissions, and account access.
          </p>
        </div>

        {canManageTeam && (
          <button
            type="button"
            onClick={() => {
              setEditingMember(null);
              setIsModalOpen(true);
            }}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-700"
          >
            <UserPlus className="h-4 w-4" />
            <span>Add Member</span>
          </button>
        )}
      </div>

      {/* Filters Toolbar */}
      <div className="flex flex-col justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center">
        <div className="relative flex-1 max-w-md">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search team member by name..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50/60 py-2 pr-8 pl-10 text-xs text-slate-800 placeholder-slate-400 focus:border-brand-600 focus:bg-white focus:outline-none"
          />
          {searchInput && (
            <button
              type="button"
              onClick={() => setSearchInput("")}
              className="absolute top-1/2 right-3 -translate-y-1/2 text-slate-400 hover:text-slate-600"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={roleFilter}
            onChange={(e) => {
              setRoleFilter(e.target.value as UserRole | "");
              setPage(1);
            }}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 focus:border-brand-600 focus:outline-none"
          >
            <option value="">All Roles</option>
            <option value="OWNER">Owner</option>
            <option value="ADMIN">Admin</option>
            <option value="SALES_MANAGER">Sales Manager</option>
            <option value="SALES_AGENT">Sales Agent</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value as UserStatus | "");
              setPage(1);
            }}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 focus:border-brand-600 focus:outline-none"
          >
            <option value="">All Statuses</option>
            <option value="ACTIVE">Active</option>
            <option value="INACTIVE">Inactive</option>
            <option value="SUSPENDED">Suspended</option>
          </select>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={handleResetFilters}
              className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset</span>
            </button>
          )}
        </div>
      </div>

      {/* Team Members Table */}
      {isLoading ? (
        <div className="space-y-3">
          {[1, 2, 3, 4].map((n) => (
            <div
              key={n}
              className="h-20 animate-pulse rounded-2xl border border-slate-200 bg-white"
            />
          ))}
        </div>
      ) : members.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white py-16 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 text-brand-600">
            <Users className="h-6 w-6" />
          </div>
          <h3 className="mt-4 text-base font-bold text-slate-900">
            No team members found
          </h3>
          <p className="mt-1 max-w-sm text-xs text-slate-500">
            {hasActiveFilters
              ? "No team members match your current filters."
              : "Start building your sales team by adding your first member."}
          </p>
        </div>
      ) : (
        <div
          className={`overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xs ${
            isFetching ? "opacity-70 transition-opacity" : ""
          }`}
        >
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="px-5 py-3.5">Member</th>
                  <th className="px-5 py-3.5">Role</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5">Assigned Leads</th>
                  <th className="px-5 py-3.5">Last Login</th>
                  {canManageTeam && (
                    <th className="px-5 py-3.5 text-right">Actions</th>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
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
                      {/* Name, Email, Phone */}
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-100 text-sm font-bold text-brand-700">
                            {member.name.charAt(0).toUpperCase()}
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <p className="truncate font-bold text-slate-900">
                                {member.name}
                              </p>
                              {isSelf && (
                                <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold text-slate-600">
                                  You
                                </span>
                              )}
                            </div>
                            <div className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-slate-500">
                              <span className="inline-flex items-center gap-1">
                                <Mail className="h-3 w-3 text-slate-400" />
                                <span>{member.email}</span>
                              </span>
                              {member.phone && (
                                <span className="inline-flex items-center gap-1">
                                  <Phone className="h-3 w-3 text-slate-400" />
                                  <span>{member.phone}</span>
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Role */}
                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-bold ${
                            ROLE_BADGE_STYLES[member.role]
                          }`}
                        >
                          <ShieldCheck className="h-3 w-3" />
                          <span>{member.role.replace(/_/g, " ")}</span>
                        </span>
                      </td>

                      {/* Status */}
                      <td className="px-5 py-4">
                        {deletable ? (
                          <button
                            type="button"
                            onClick={() => handleQuickStatusToggle(member)}
                            title="Click to toggle Active / Suspended"
                            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-bold transition hover:opacity-80 ${
                              STATUS_BADGE_STYLES[member.status]
                            }`}
                          >
                            <span
                              className={`h-1.5 w-1.5 rounded-full ${
                                member.status === "ACTIVE"
                                  ? "bg-emerald-500"
                                  : member.status === "SUSPENDED"
                                    ? "bg-rose-500"
                                    : "bg-slate-400"
                              }`}
                            />
                            <span>{member.status}</span>
                          </button>
                        ) : (
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-bold ${
                              STATUS_BADGE_STYLES[member.status]
                            }`}
                          >
                            <span
                              className={`h-1.5 w-1.5 rounded-full ${
                                member.status === "ACTIVE"
                                  ? "bg-emerald-500"
                                  : "bg-slate-400"
                              }`}
                            />
                            <span>{member.status}</span>
                          </span>
                        )}
                      </td>

                      {/* Assigned Leads */}
                      <td className="px-5 py-4">
                        <span className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">
                          <Users className="h-3.5 w-3.5 text-slate-500" />
                          <span>{member._count?.ownedLeads ?? 0} leads</span>
                        </span>
                      </td>

                      {/* Last Login */}
                      <td className="px-5 py-4 text-xs text-slate-500">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5 text-slate-400" />
                          <span>
                            {member.lastLoginAt
                              ? new Date(
                                  member.lastLoginAt,
                                ).toLocaleDateString()
                              : "Never"}
                          </span>
                        </span>
                      </td>

                      {/* Actions */}
                      {canManageTeam && (
                        <td className="px-5 py-4 text-right">
                          <div className="inline-flex items-center justify-end gap-1">
                            {editable && (
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingMember(member);
                                  setIsModalOpen(true);
                                }}
                                title="Edit member"
                                className="rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
                              >
                                <Pencil className="h-4 w-4" />
                              </button>
                            )}
                            {deletable && (
                              <button
                                type="button"
                                onClick={() => handleDelete(member)}
                                title="Remove member"
                                className="rounded-lg p-1.5 text-slate-500 transition hover:bg-rose-50 hover:text-rose-600"
                              >
                                <Trash2 className="h-4 w-4" />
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
      )}

      {/* Pagination */}
      <PaginationBar
        page={page}
        totalPages={totalPages}
        totalCount={totalCount}
        itemLabel="members"
        onPageChange={setPage}
      />

      {/* Add / Edit Member Modal */}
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
