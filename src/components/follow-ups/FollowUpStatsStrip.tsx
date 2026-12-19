import {
  AlertTriangle,
  CalendarClock,
  Clock,
  CheckCircle2,
} from "lucide-react";
import {
  type FollowUpStats,
  type FollowUpStatus,
} from "../../store/slices/followUpsApiSlice";

/** "TODAY" = follow-ups whose due date falls today (date range, not a status) */
export type FollowUpFilter = "ALL" | "TODAY" | FollowUpStatus;

interface FollowUpStatsStripProps {
  stats?: FollowUpStats;
  isLoading: boolean;
  selectedStatus: FollowUpFilter;
  onSelectStatus: (status: FollowUpFilter) => void;
}

interface StatCard {
  key: string;
  label: string;
  shortLabel: string;
  value: number;
  /** undefined => informational card (not a status filter) */
  filterStatus?: Exclude<FollowUpFilter, "ALL">;
  icon: typeof Clock;
  idle: string;
  dot: string;
  active: string;
  iconWrap: string;
  valueColor: string;
  ring: string;
}

export default function FollowUpStatsStrip({
  stats,
  isLoading,
  selectedStatus,
  onSelectStatus,
}: FollowUpStatsStripProps) {
  const cards: StatCard[] = [
    {
      key: "overdue",
      label: "Overdue",
      shortLabel: "Overdue",
      value: stats?.overdue ?? 0,
      filterStatus: "OVERDUE",
      icon: AlertTriangle,
      idle: "border-slate-200 bg-white hover:border-rose-300",
      dot: "bg-rose-500",
      active: "border-rose-400 bg-rose-100/80 ring-2 ring-rose-200",
      iconWrap: "bg-rose-100/80 text-rose-600",
      valueColor: "text-rose-700",
      ring: "focus-visible:ring-rose-300",
    },
    {
      key: "dueToday",
      label: "Due today",
      shortLabel: "Today",
      value: stats?.dueToday ?? 0,
      filterStatus: "TODAY",
      icon: CalendarClock,
      idle: "border-slate-200 bg-white hover:border-sky-300",
      dot: "bg-sky-500",
      active: "border-sky-400 bg-sky-100/80 ring-2 ring-sky-200",
      iconWrap: "bg-sky-100/80 text-sky-600",
      valueColor: "text-sky-700",
      ring: "focus-visible:ring-sky-300",
    },
    {
      // Amber to match the PENDING badge/icon used on the cards below
      key: "pending",
      label: "Pending",
      shortLabel: "Pending",
      value: stats?.pending ?? 0,
      filterStatus: "PENDING",
      icon: Clock,
      idle: "border-slate-200 bg-white hover:border-amber-300",
      dot: "bg-amber-500",
      active: "border-amber-400 bg-amber-100/80 ring-2 ring-amber-200",
      iconWrap: "bg-amber-100/80 text-amber-600",
      valueColor: "text-amber-700",
      ring: "focus-visible:ring-amber-300",
    },
    {
      key: "completed",
      label: "Completed",
      shortLabel: "Done",
      value: stats?.completed ?? 0,
      filterStatus: "COMPLETED",
      icon: CheckCircle2,
      idle: "border-slate-200 bg-white hover:border-emerald-300",
      dot: "bg-emerald-500",
      active: "border-emerald-400 bg-emerald-100/80 ring-2 ring-emerald-200",
      iconWrap: "bg-emerald-100/80 text-emerald-600",
      valueColor: "text-emerald-700",
      ring: "focus-visible:ring-emerald-300",
    },
  ];

  return (
    <div className="grid grid-cols-4 gap-2 sm:gap-3 lg:gap-4">
      {cards.map((card) => {
        const Icon = card.icon;
        const isFilter = Boolean(card.filterStatus);
        const isSelected = isFilter && selectedStatus === card.filterStatus;
        const needsAttention = card.key === "overdue" && card.value > 0;
        const idleClass = needsAttention
          ? "border-rose-200 bg-rose-50/60 hover:bg-rose-50"
          : card.idle;

        const content = (
          <>
            {/* Icon hidden on mobile to keep four cards in one row */}
            <div
              className={`hidden h-10 w-10 shrink-0 items-center justify-center rounded-xl sm:flex ${card.iconWrap}`}
            >
              <Icon className="h-5 w-5" aria-hidden="true" />
            </div>

            <div className="min-w-0 text-center sm:text-left">
              <p className="flex items-center justify-center gap-1.5 text-[11px] font-medium text-slate-500 sm:justify-start sm:text-xs">
                <span
                  aria-hidden="true"
                  className={`h-1.5 w-1.5 shrink-0 rounded-full ${card.dot}`}
                />
                <span className="truncate sm:hidden">{card.shortLabel}</span>
                <span className="hidden truncate sm:inline">{card.label}</span>
              </p>
              {isLoading ? (
                <div className="mx-auto mt-1 h-5 w-8 animate-pulse rounded bg-slate-100 sm:mx-0 sm:h-6 sm:w-10" />
              ) : (
                <p
                  className={`text-lg leading-tight font-bold tabular-nums sm:text-2xl ${card.valueColor}`}
                >
                  {card.value}
                </p>
              )}
            </div>
          </>
        );

        const base =
          "flex flex-col items-center justify-center rounded-xl border px-1.5 py-2.5 shadow-2xs transition sm:flex-row sm:justify-start sm:gap-3 sm:rounded-2xl sm:p-4";

        if (!isFilter) {
          return (
            <div key={card.key} className={`${base} ${idleClass}`}>
              {content}
            </div>
          );
        }

        return (
          <button
            key={card.key}
            type="button"
            aria-pressed={isSelected}
            onClick={() =>
              onSelectStatus(isSelected ? "ALL" : card.filterStatus!)
            }
            className={`${base} focus:outline-none focus-visible:ring-2 ${card.ring} ${
              isSelected ? card.active : idleClass
            }`}
          >
            {content}
          </button>
        );
      })}
    </div>
  );
}
