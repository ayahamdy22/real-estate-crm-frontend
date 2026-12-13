import { useEffect, useMemo, useState } from "react";
import {
  Plus,
  Search,
  CalendarCheck2,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
} from "lucide-react";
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
} from "../../constants";
import FollowUpCard from "../../components/follow-ups/FollowUpCard";
import FollowUpFormModal from "../../components/follow-ups/FollowUpFormModal";
import FollowUpRescheduleModal from "../../components/follow-ups/FollowUpRescheduleModal";
import FollowUpStatsStrip from "../../components/follow-ups/FollowUpStatsStrip";

const STATUS_TABS: ("ALL" | FollowUpStatus)[] = [
  "ALL",
  ...FOLLOW_UP_STATUS_ORDER,
];

function getPriorityRank(item: FollowUp): number {
  const isPast = new Date(item.dueAt).getTime() < Date.now();
  if (item.status === "OVERDUE" || (item.status === "PENDING" && isPast)) {
    return 0; // المتأخر / اللي معاده عدّى أولاً
  }
  if (item.status === "PENDING") {
    return 1; // القادم اللي عليه الدور ثانياً
  }
  return 2; // المكتمل أو الملغي في الآخر
}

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
    }, 350);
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

  const rawFollowUps = useMemo(
    () => followUpsRes?.data || [],
    [followUpsRes?.data],
  );

  const followUps = useMemo(() => {
    const copy = [...rawFollowUps];
    copy.sort((a, b) => {
      const rankDiff = getPriorityRank(a) - getPriorityRank(b);
      if (rankDiff !== 0) return rankDiff;

      const timeA = new Date(a.dueAt).getTime();
      const timeB = new Date(b.dueAt).getTime();

      if (getPriorityRank(a) === 2) {
        return timeB - timeA; // المكتمل/الملغي الأحدث أولاً
      }
      return timeA - timeB; // المتأخر والقادم الأقرب ميعاداً أولاً
    });
    return copy;
  }, [rawFollowUps]);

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

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              Follow-ups & Reminders
            </h1>
            <span className="rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-bold text-brand-700">
              {totalCount} Tasks
            </span>
          </div>
          <p className="mt-1 text-sm text-slate-500">
            Prioritized reminders for calls, site visits, and overdue client
            check-ins.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsCreateOpen(true)}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-700"
        >
          <Plus className="h-4 w-4" />
          <span>Schedule Follow-up</span>
        </button>
      </div>

      {/* KPI Summary Strip */}
      <FollowUpStatsStrip
        stats={statsRes}
        isLoading={isStatsLoading}
        selectedStatus={selectedStatus}
        onSelectStatus={(nextStatus) => {
          setSelectedStatus(nextStatus);
          setPage(1);
        }}
      />

      {/* Status Filter Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {STATUS_TABS.map((tab) => {
          const isActive = selectedStatus === tab;
          const label =
            tab === "ALL" ? "All Tasks" : FOLLOW_UP_STATUS_CONFIG[tab].label;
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
              className={`shrink-0 rounded-xl border px-4 py-2 text-xs font-semibold transition ${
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

      {/* Search Bar */}
      <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search follow-up notes..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50/60 py-2 pr-4 pl-10 text-sm text-slate-900 placeholder-slate-400 focus:border-brand-600 focus:bg-white focus:outline-none"
          />
        </div>

        {(selectedStatus !== "ALL" || debouncedNotes) && (
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset</span>
          </button>
        )}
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
      {totalPages > 1 && (
        <div className="flex flex-col items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-3.5 text-xs text-slate-600 sm:flex-row">
          <p>
            Page <span className="font-bold text-slate-900">{page}</span> of{" "}
            <span className="font-bold text-slate-900">{totalPages}</span> (
            {totalCount} total tasks)
          </p>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-1.5 font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" />
              <span>Previous</span>
            </button>
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-1.5 font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
            >
              <span>Next</span>
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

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
