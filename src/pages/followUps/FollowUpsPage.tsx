import { useEffect, useMemo, useState } from "react";
import { Plus, Search, CalendarCheck2, RotateCcw, X } from "lucide-react";
import {
  useGetFollowUpsQuery,
  useGetFollowUpStatsQuery,
  useUpdateFollowUpStatusMutation,
  type FollowUp,
  type FollowUpStatus,
} from "../../store/slices/followUpsApiSlice";
import { useAppDispatch } from "../../store/store";
import { showNotification } from "../../store/slices/uiSlice";
import {
  FOLLOW_UP_STATUS_CONFIG,
  FOLLOW_UP_STATUS_ORDER,
} from "../../common/constants";
import FollowUpCard from "../../components/follow-ups/FollowUpCard";
import FollowUpFormModal from "../../components/follow-ups/FollowUpFormModal";
import FollowUpRescheduleModal from "../../components/follow-ups/FollowUpRescheduleModal";
import FollowUpStatsStrip, {
  type FollowUpFilter,
} from "../../components/follow-ups/FollowUpStatsStrip";
import PaginationBar from "../../common/ui/PaginationBar";

const STATUS_TABS: ("ALL" | FollowUpStatus)[] = [
  "ALL",
  ...FOLLOW_UP_STATUS_ORDER,
];

export default function FollowUpsPage() {
  const dispatch = useAppDispatch();

  const [page, setPage] = useState(1);
  const [selectedStatus, setSelectedStatus] = useState<FollowUpFilter>("ALL");
  const [searchInput, setSearchInput] = useState("");
  const [debouncedNotes, setDebouncedNotes] = useState("");
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [reschedulingItem, setReschedulingItem] = useState<FollowUp | null>(
    null,
  );
  const [updatingId, setUpdatingId] = useState<number | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedNotes(searchInput.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  // "Today" is a date range, not a status, so it is filtered in the browser
  // (local timezone) on top of a larger page of results.
  const isToday = selectedStatus === "TODAY";
  const todayBounds = useMemo(() => {
    if (!isToday) return null;
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    const end = new Date();
    end.setHours(23, 59, 59, 999);
    return { start: start.getTime(), end: end.getTime() };
  }, [isToday]);

  const { data: statsRes, isLoading: isStatsLoading } =
    useGetFollowUpStatsQuery();

  const {
    data: followUpsRes,
    isLoading,
    isFetching,
  } = useGetFollowUpsQuery({
    page: isToday ? 1 : page,
    limit: isToday ? 100 : 10,
    ...(selectedStatus !== "ALL" &&
      selectedStatus !== "TODAY" && { status: selectedStatus }),
    ...(debouncedNotes && { notes: debouncedNotes }),
  });

  const [updateStatus] = useUpdateFollowUpStatusMutation();

  const allRows = followUpsRes?.data || [];
  const todayRows =
    isToday && todayBounds
      ? allRows.filter((f) => {
          const t = new Date(f.dueAt).getTime();
          return t >= todayBounds.start && t <= todayBounds.end;
        })
      : null;

  const followUps = todayRows
    ? todayRows.slice((page - 1) * 10, page * 10)
    : allRows;
  const totalCount = todayRows ? todayRows.length : followUpsRes?.total || 0;
  const totalPages = todayRows
    ? Math.max(1, Math.ceil(todayRows.length / 10))
    : followUpsRes?.totalPages || 1;
  const hasFilters = selectedStatus !== "ALL" || Boolean(debouncedNotes);

  const handleStatusChange = async (id: number, status: FollowUpStatus) => {
    setUpdatingId(id);
    try {
      await updateStatus({ id, status }).unwrap();
      dispatch(
        showNotification({
          type: "success",
          message: `Follow-up marked as ${FOLLOW_UP_STATUS_CONFIG[status].label}.`,
        }),
      );
    } catch {
      dispatch(
        showNotification({
          type: "error",
          message: "Failed to update follow-up status.",
        }),
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const handleReset = () => {
    setSelectedStatus("ALL");
    setSearchInput("");
    setDebouncedNotes("");
    setPage(1);
  };

  const selectStatus = (status: FollowUpFilter) => {
    setSelectedStatus(status);
    setPage(1);
  };

  return (
    <div className="mx-auto w-full max-w-6xl space-y-5 sm:space-y-6">
      {/* Header: title */}
      <header className="min-w-0">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
            Follow-ups &amp; Reminders
          </h1>
          <span className="rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-semibold text-brand-700 tabular-nums">
            {totalCount} {totalCount === 1 ? "task" : "tasks"}
          </span>
        </div>
        <p className="mt-1 max-w-xl text-sm text-slate-500">
          Calls, site visits, and client check-ins, with overdue items first.
        </p>
      </header>

      {/* Search + Schedule (always side by side) */}
      <div className="flex items-center gap-2 sm:gap-3">
        <div className="relative min-w-0 flex-1">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search follow-up notes"
            aria-label="Search follow-up notes"
            className="h-11 w-full rounded-xl border border-slate-200 bg-white pr-10 pl-10 text-sm text-slate-900 shadow-2xs placeholder-slate-400 focus:border-brand-600 focus:ring-2 focus:ring-brand-100 focus:outline-none [&::-webkit-search-cancel-button]:hidden"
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

        <button
          type="button"
          onClick={() => setIsCreateOpen(true)}
          aria-label="Schedule follow-up"
          className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-brand-600 px-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-300 focus-visible:ring-offset-2 sm:px-4"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span className="sm:hidden">Schedule</span>
          <span className="hidden sm:inline">Schedule follow-up</span>
        </button>
      </div>

      {/* KPI Summary: 4 cards in one row on every screen size */}
      <FollowUpStatsStrip
        stats={statsRes}
        isLoading={isStatsLoading}
        selectedStatus={selectedStatus}
        onSelectStatus={selectStatus}
      />

      {/* Status tabs + reset */}
      <div className="flex items-center gap-2">
        <div
          role="tablist"
          aria-label="Filter by status"
          className="-mx-1 flex min-w-0 flex-1 gap-2 overflow-x-auto px-1 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {STATUS_TABS.map((tab) => {
            const isActive = selectedStatus === tab;
            const label =
              tab === "ALL" ? "All" : FOLLOW_UP_STATUS_CONFIG[tab].label;
            const activeClass =
              tab === "ALL"
                ? "border-brand-600 bg-brand-50 text-brand-700"
                : FOLLOW_UP_STATUS_CONFIG[tab].activeTab;

            return (
              <button
                key={tab}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => selectStatus(tab)}
                className={`shrink-0 rounded-full border px-4 py-1.5 text-xs font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-300 ${
                  isActive
                    ? activeClass
                    : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>

        {hasFilters && (
          <button
            type="button"
            onClick={handleReset}
            className="mb-1 inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-300"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reset</span>
          </button>
        )}
      </div>

      {/* List */}
      {isLoading ? (
        <div className="space-y-3" aria-busy="true">
          {[1, 2, 3, 4].map((n) => (
            <div
              key={n}
              className="h-32 animate-pulse rounded-2xl border border-slate-200 bg-white sm:h-28"
            />
          ))}
        </div>
      ) : followUps.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-4 py-14 text-center sm:py-16">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 text-brand-600">
            <CalendarCheck2 className="h-6 w-6" aria-hidden="true" />
          </div>
          <h3 className="mt-4 text-base font-semibold text-slate-900">
            {hasFilters ? "No matching follow-ups" : "No follow-ups yet"}
          </h3>
          <p className="mt-1 max-w-sm text-sm text-slate-500">
            {hasFilters
              ? "Try a different status or search term."
              : "Schedule a reminder to keep your deals moving."}
          </p>
          <button
            type="button"
            onClick={hasFilters ? handleReset : () => setIsCreateOpen(true)}
            className="mt-5 inline-flex min-h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            {hasFilters ? (
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Plus className="h-4 w-4" aria-hidden="true" />
            )}
            <span>{hasFilters ? "Reset filters" : "Schedule follow-up"}</span>
          </button>
        </div>
      ) : (
        <div
          aria-live="polite"
          className={`space-y-3 transition-opacity ${
            isFetching ? "opacity-60" : ""
          }`}
        >
          {followUps.map((item) => (
            <FollowUpCard
              key={item.id}
              followUp={item}
              isRowBusy={updatingId === item.id}
              onStatusChange={handleStatusChange}
              onReschedule={(target) => setReschedulingItem(target)}
            />
          ))}
        </div>
      )}

      <PaginationBar
        page={page}
        totalPages={totalPages}
        totalCount={totalCount}
        itemLabel="tasks"
        onPageChange={setPage}
      />

      <FollowUpFormModal
        key={isCreateOpen ? "create-open" : "create-closed"}
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
      />

      <FollowUpRescheduleModal
        key={
          reschedulingItem
            ? `reschedule-${reschedulingItem.id}`
            : "reschedule-closed"
        }
        followUp={reschedulingItem}
        onClose={() => setReschedulingItem(null)}
      />
    </div>
  );
}
