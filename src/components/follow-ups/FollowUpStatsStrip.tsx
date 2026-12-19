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

interface FollowUpStatsStripProps {
  stats?: FollowUpStats;
  isLoading: boolean;
  selectedStatus: "ALL" | FollowUpStatus;
  onSelectStatus: (status: "ALL" | FollowUpStatus) => void;
}

export default function FollowUpStatsStrip({
  stats,
  isLoading,
  selectedStatus,
  onSelectStatus,
}: FollowUpStatsStripProps) {
  const cards: Array<{
    key: string;
    label: string;
    shortLabel: string;
    value: number;
    filterStatus: FollowUpStatus;
    icon: typeof Clock;
    cardBg: string;
    border: string;
    iconWrap: string;
    valueColor: string;
    activeRing: string;
  }> = [
    {
      key: "overdue",
      label: "Overdue",
      shortLabel: "Overdue",
      value: stats?.overdue ?? 0,
      filterStatus: "OVERDUE",
      icon: AlertTriangle,
      cardBg: "bg-rose-50/55 hover:bg-rose-50/90",
      border: "border-rose-200/75",
      iconWrap: "bg-rose-100/80 text-rose-600",
      valueColor: "text-rose-900",
      activeRing: "border-rose-400 ring-2 ring-rose-500/20",
    },
    {
      key: "dueToday",
      label: "Due Today",
      shortLabel: "Today",
      value: stats?.dueToday ?? 0,
      filterStatus: "PENDING",
      icon: CalendarClock,
      cardBg: "bg-amber-50/55 hover:bg-amber-50/90",
      border: "border-amber-200/75",
      iconWrap: "bg-amber-100/80 text-amber-600",
      valueColor: "text-amber-900",
      activeRing: "border-amber-400 ring-2 ring-amber-500/20",
    },
    {
      key: "pending",
      label: "Pending",
      shortLabel: "Pending",
      value: stats?.pending ?? 0,
      filterStatus: "PENDING",
      icon: Clock,
      cardBg: "bg-brand-50/55 hover:bg-brand-50/90",
      border: "border-brand-200/75",
      iconWrap: "bg-brand-100/80 text-brand-600",
      valueColor: "text-brand-900",
      activeRing: "border-brand-400 ring-2 ring-brand-500/20",
    },
    {
      key: "completed",
      label: "Completed",
      shortLabel: "Done",
      value: stats?.completed ?? 0,
      filterStatus: "COMPLETED",
      icon: CheckCircle2,
      cardBg: "bg-emerald-50/55 hover:bg-emerald-50/90",
      border: "border-emerald-200/75",
      iconWrap: "bg-emerald-100/80 text-emerald-600",
      valueColor: "text-emerald-900",
      activeRing: "border-emerald-400 ring-2 ring-emerald-500/20",
    },
  ];

  return (
    <div className="grid grid-cols-4 gap-2 sm:gap-3 lg:gap-4">
      {cards.map((card) => {
        const Icon = card.icon;
        const isSelected = selectedStatus === card.filterStatus;

        return (
          <button
            key={card.key}
            type="button"
            onClick={() =>
              onSelectStatus(isSelected ? "ALL" : card.filterStatus)
            }
            className={`flex flex-col items-center justify-center rounded-2xl border px-2 py-2.5 text-center shadow-2xs transition lg:flex-row lg:items-center lg:justify-between lg:px-4 lg:py-3.5 lg:text-left ${card.cardBg} ${
              isSelected ? card.activeRing : card.border
            }`}
          >
            <div className="flex flex-col items-center lg:items-start">
              <span className="line-clamp-1 text-[10px] font-semibold text-slate-600 lg:text-[11px]">
                <span className="lg:hidden">{card.shortLabel}</span>
                <span className="hidden lg:inline">{card.label}</span>
              </span>

              {isLoading ? (
                <div className="mt-1 h-4 w-7 animate-pulse rounded bg-white/80 lg:h-5 lg:w-9" />
              ) : (
                <span
                  className={`mt-0.5 text-sm font-extrabold tabular-nums lg:text-lg ${card.valueColor}`}
                >
                  {card.value}
                </span>
              )}
            </div>

            <div
              className={`mt-1.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg lg:mt-0 lg:h-9 lg:w-9 lg:rounded-xl ${card.iconWrap}`}
            >
              <Icon className="h-3.5 w-3.5 lg:h-4 lg:w-4" />
            </div>
          </button>
        );
      })}
    </div>
  );
}
