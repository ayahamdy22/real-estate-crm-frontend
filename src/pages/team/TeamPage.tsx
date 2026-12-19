import { useMemo, useState } from "react";
import { UserPlus, Search, X, Users, RotateCcw } from "lucide-react";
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
import TeamMemberRow from "../../components/team/TeamMemberRow";

const selectClass =
  "h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700 shadow-2xs focus:border-brand-600 focus:ring-2 focus:ring-brand-100 focus:outline-none";

export default function TeamPage() {
  const dispatch = useAppDispatch();
  const { user: currentUser } = useAppSelector((s) => s.auth);
  const canManage =
    currentUser?.role === "OWNER" || currentUser?.role === "ADMIN";

  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<UserRole | "">("");
  const [statusFilter, setStatusFilter] = useState<UserStatus | "">("");
  const [modal, setModal] = useState<{
    open: boolean;
    member: TeamMember | null;
  }>({
    open: false,
    member: null,
  });

  const isSearching = search.trim().length > 0;

  const {
    data: usersRes,
    isLoading,
    isFetching,
  } = useGetUsersQuery({
    page: isSearching ? 1 : page,
    limit: isSearching ? 100 : 10,
    ...(roleFilter && { role: roleFilter }),
    ...(statusFilter && { status: statusFilter }),
  });

  const [updateUser] = useUpdateUserMutation();
  const [deleteUser] = useDeleteUserMutation();

  const members = useMemo(() => {
    const list = usersRes?.data || [];
    const q = search.trim().toLowerCase();
    if (!q) return list;
    return list.filter(
      (m) =>
        m.name.toLowerCase().includes(q) ||
        m.email.toLowerCase().includes(q) ||
        (m.phone && m.phone.toLowerCase().includes(q)),
    );
  }, [usersRes?.data, search]);

  const hasFilters = Boolean(isSearching || roleFilter || statusFilter);
  const totalCount = isSearching ? members.length : usersRes?.total || 0;
  const totalPages = isSearching ? 1 : usersRes?.totalPages || 1;

  const resetFilters = () => {
    setSearch("");
    setRoleFilter("");
    setStatusFilter("");
    setPage(1);
  };

  const notify = (type: "success" | "error", message: string) =>
    dispatch(showNotification({ type, message }));

  const handleToggleStatus = async (m: TeamMember) => {
    const nextStatus: UserStatus =
      m.status === "ACTIVE" ? "SUSPENDED" : "ACTIVE";
    try {
      await updateUser({ id: m.id, status: nextStatus }).unwrap();
      notify("success", `${m.name}'s status changed to ${nextStatus}.`);
    } catch (err: unknown) {
      notify(
        "error",
        (err as { data?: { message?: string } })?.data?.message ||
          "Failed to update member status.",
      );
    }
  };

  const handleDelete = async (m: TeamMember) => {
    if (!window.confirm(`Remove "${m.name}" from the team?`)) return;
    try {
      await deleteUser(m.id).unwrap();
      notify("success", `${m.name} has been removed from the team.`);
    } catch (err: unknown) {
      notify(
        "error",
        (err as { data?: { message?: string } })?.data?.message ||
          "Failed to remove team member.",
      );
    }
  };

  return (
    <div className="mx-auto w-full max-w-7xl space-y-5 sm:space-y-6">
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

        {canManage && (
          <button
            type="button"
            onClick={() => setModal({ open: true, member: null })}
            className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-xl bg-brand-600 px-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-700 sm:px-4"
          >
            <UserPlus className="h-4 w-4" aria-hidden="true" />
            <span className="sm:hidden">Add</span>
            <span className="hidden sm:inline">Add member</span>
          </button>
        )}
      </header>

      <div className="grid grid-cols-2 gap-2 sm:flex sm:items-center sm:gap-3">
        <div className="relative col-span-2 min-w-0 sm:flex-1">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search by name, email, or phone"
            aria-label="Search team members"
            className="h-11 w-full rounded-xl border border-slate-200 bg-white pr-9 pl-10 text-sm text-slate-900 shadow-2xs placeholder-slate-400 focus:border-brand-600 focus:ring-2 focus:ring-brand-100 focus:outline-none [&::-webkit-search-cancel-button]:hidden"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch("")}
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

        {hasFilters && (
          <button
            type="button"
            onClick={resetFilters}
            className="col-span-2 inline-flex h-11 shrink-0 items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 text-sm font-semibold text-slate-600 shadow-2xs transition hover:bg-slate-50 sm:col-span-1"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>Reset</span>
          </button>
        )}
      </div>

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
            {hasFilters ? "No matching members" : "No team members yet"}
          </h3>
          <p className="mt-1 max-w-sm text-sm text-slate-500">
            {hasFilters
              ? "Try a different name, role, or status."
              : "Start building your sales team by adding your first member."}
          </p>
          <button
            type="button"
            onClick={
              hasFilters
                ? resetFilters
                : () => setModal({ open: true, member: null })
            }
            className="mt-5 inline-flex min-h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            {hasFilters ? (
              <>
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                <span>Reset filters</span>
              </>
            ) : (
              <>
                <UserPlus className="h-4 w-4" aria-hidden="true" />
                <span>Add member</span>
              </>
            )}
          </button>
        </div>
      ) : (
        <div
          aria-live="polite"
          className={isFetching ? "opacity-60 transition-opacity" : ""}
        >
          <div className="space-y-3 md:hidden">
            {members.map((m) => {
              const isSelf = m.id === currentUser?.id;
              const canEdit =
                canManage &&
                !(m.role === "OWNER" && currentUser?.role !== "OWNER");
              return (
                <TeamMemberRow
                  key={m.id}
                  member={m}
                  variant="card"
                  isSelf={isSelf}
                  canEdit={canEdit}
                  canDelete={canEdit && !isSelf && m.role !== "OWNER"}
                  onEdit={(member) => setModal({ open: true, member })}
                  onDelete={handleDelete}
                  onToggleStatus={handleToggleStatus}
                />
              );
            })}
          </div>

          <div className="hidden overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xs md:block">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-500">
                    <th className="px-4 py-3 whitespace-nowrap">Member</th>
                    <th className="px-4 py-3 whitespace-nowrap">Role</th>
                    <th className="px-4 py-3 whitespace-nowrap">Status</th>
                    <th className="px-4 py-3 whitespace-nowrap">
                      Assigned leads
                    </th>
                    <th className="px-4 py-3 whitespace-nowrap">Last login</th>
                    {canManage && (
                      <th className="px-4 py-3 text-right whitespace-nowrap">
                        <span className="sr-only">Actions</span>
                      </th>
                    )}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {members.map((m) => {
                    const isSelf = m.id === currentUser?.id;
                    const canEdit =
                      canManage &&
                      !(m.role === "OWNER" && currentUser?.role !== "OWNER");
                    return (
                      <TeamMemberRow
                        key={m.id}
                        member={m}
                        variant="row"
                        isSelf={isSelf}
                        canEdit={canEdit}
                        canDelete={canEdit && !isSelf && m.role !== "OWNER"}
                        onEdit={(member) => setModal({ open: true, member })}
                        onDelete={handleDelete}
                        onToggleStatus={handleToggleStatus}
                      />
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
          modal.open
            ? `member-${modal.member?.id ?? "create"}`
            : "member-closed"
        }
        isOpen={modal.open}
        editingMember={modal.member}
        currentUserRole={currentUser?.role}
        isSelf={modal.member?.id === currentUser?.id}
        onClose={() => setModal({ open: false, member: null })}
      />
    </div>
  );
}
