import { useEffect, useState } from "react";
import { Plus, Search, CalendarCheck2, RotateCcw } from "lucide-react";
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
import FollowUpStatsStrip from "../../components/follow-ups/FollowUpStatsStrip";
import PaginationBar from "../../common/ui/PaginationBar";

const STATUS_TABS: ("ALL" | FollowUpStatus)[] = [
  "ALL",
  ...FOLLOW_UP_STATUS_ORDER,
];

export default function FollowUpsPage() {
  const dispatch = useAppDispatch();

  const [page, setPage] = useState(1);
  const [selectedStatus, setSelectedStatus] = useState<"ALL" | FollowUpStatus>(
    "ALL",
  );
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
    }, 150);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const { data: statsRes, isLoading: isStatsLoading } =
    useGetFollowUpStatsQuery();

  const {
    data: followUpsRes,
    isLoading,
    isFetching,
  } = useGetFollowUpsQuery({
    page,
    limit: 10,
    ...(selectedStatus !== "ALL" && { status: selectedStatus }),
    ...(debouncedNotes && { notes: debouncedNotes }),
  });

  const [updateStatus] = useUpdateFollowUpStatusMutation();

  const followUps = followUpsRes?.data || [];
  const totalPages = followUpsRes?.totalPages || 1;
  const totalCount = followUpsRes?.total || 0;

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

  const hasFilters = Boolean(selectedStatus !== "ALL" || debouncedNotes);

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2">
          <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
            Follow-ups & Reminders
          </h1>
          <span className="rounded-full bg-brand-50 px-2.5 py-0.5 text-[11px] font-bold tabular-nums text-brand-700">
            {totalCount} Tasks
          </span>
        </div>
        <p className="mt-0.5 text-xs text-slate-500 sm:text-sm">
          Prioritized reminders for calls, site visits, and overdue client
          check-ins.
        </p>
      </div>

      {/* 1. Search + Schedule (Top toolbar, always side-by-side) */}
      <div className="flex items-center gap-1.5 rounded-2xl border border-slate-200 bg-white p-2 shadow-2xs sm:gap-2.5 sm:p-2.5">
        <div className="relative min-w-0 flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-slate-400 sm:left-3.5 sm:h-4 sm:w-4" />
          <input
            type="text"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search follow-up notes..."
            className="h-9 w-full min-w-0 rounded-xl border border-slate-200 bg-slate-50/70 pr-2.5 pl-8 text-xs text-slate-900 placeholder-slate-400 transition focus:border-brand-600 focus:bg-white focus:outline-none sm:h-10 sm:pl-10 sm:text-sm"
          />
        </div>

        {hasFilters && (
          <button
            type="button"
            onClick={handleReset}
            title="Reset filters"
            className="inline-flex h-9 shrink-0 items-center justify-center rounded-xl border border-slate-200 px-2.5 text-slate-600 transition hover:bg-slate-50 sm:h-10 sm:px-3"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        )}

        <button
          type="button"
          onClick={() => setIsCreateOpen(true)}
          className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-xl bg-brand-600 px-3 text-xs font-semibold text-white shadow-xs transition hover:bg-brand-700 sm:h-10 sm:px-4 sm:text-sm"
        >
          <Plus className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
          <span className="sm:hidden">Schedule</span>
          <span className="hidden sm:inline">Schedule Follow-up</span>
        </button>
      </div>

      {/* 2. KPI Summary Strip */}
      <FollowUpStatsStrip
        stats={statsRes}
        isLoading={isStatsLoading}
        selectedStatus={selectedStatus}
        onSelectStatus={(nextStatus) => {
          setSelectedStatus(nextStatus);
          setPage(1);
        }}
      />

      {/* 3. Status Filter Tabs */}
      <div className="flex flex-nowrap items-center gap-1 sm:gap-2">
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
              onClick={() => {
                setSelectedStatus(tab);
                setPage(1);
              }}
              className={`min-w-0 flex-1 rounded-xl border px-1.5 py-1.5 text-[10px] font-semibold whitespace-nowrap transition sm:flex-initial sm:px-3.5 sm:text-xs ${
                isActive
                  ? `${activeClass} shadow-2xs`
                  : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
              }`}
            >
              {label}
            </button>
          );
        })}
      </div>

      {/* Follow-ups List */}
      {isLoading ? (
        <div className="space-y-3">
          {[1, 2, 3, 4].map((n) => (
            <div
              key={n}
              className="h-28 animate-pulse rounded-2xl border border-slate-200 bg-white"
            />
          ))}
        </div>
      ) : followUps.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white py-16 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 text-brand-600">
            <CalendarCheck2 className="h-6 w-6" />
          </div>
          <h3 className="mt-4 text-base font-bold text-slate-900">
            No follow-ups found
          </h3>
          <p className="mt-1 max-w-sm text-xs text-slate-500">
            You&apos;re all caught up! Schedule a new follow-up reminder to keep
            deals moving forward.
          </p>
        </div>
      ) : (
        <div
          className={`space-y-3 ${isFetching ? "opacity-70 transition-opacity" : ""}`}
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

      {/* Pagination */}
      <PaginationBar
        page={page}
        totalPages={totalPages}
        totalCount={totalCount}
        itemLabel="tasks"
        onPageChange={setPage}
      />

      {/* Create Schedule Modal */}
      <FollowUpFormModal
        key={isCreateOpen ? "create-open" : "create-closed"}
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
      />

      {/* Reschedule Modal */}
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
