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
    idleClass: string;
    activeClass: string;
    iconWrap: string;
    valueColor: string;
  }> = [
    {
      key: "overdue",
      label: "Overdue",
      shortLabel: "Overdue",
      value: stats?.overdue ?? 0,
      filterStatus: "OVERDUE",
      icon: AlertTriangle,
      idleClass: "border-rose-200/80 bg-rose-50/55 hover:bg-rose-50/90",
      activeClass: "border-rose-400 bg-rose-100/80",
      iconWrap: "bg-rose-100/80 text-rose-600",
      valueColor: "text-rose-900",
    },
    {
      key: "dueToday",
      label: "Due Today",
      shortLabel: "Today",
      value: stats?.dueToday ?? 0,
      filterStatus: "PENDING",
      icon: CalendarClock,
      idleClass: "border-amber-200/80 bg-amber-50/55 hover:bg-amber-50/90",
      activeClass: "border-amber-400 bg-amber-100/80",
      iconWrap: "bg-amber-100/80 text-amber-600",
      valueColor: "text-amber-900",
    },
    {
      key: "pending",
      label: "Pending",
      shortLabel: "Pending",
      value: stats?.pending ?? 0,
      filterStatus: "PENDING",
      icon: Clock,
      idleClass: "border-indigo-200/80 bg-indigo-50/55 hover:bg-indigo-50/90",
      activeClass: "border-indigo-400 bg-indigo-100/85",
      iconWrap: "bg-indigo-100/80 text-indigo-600",
      valueColor: "text-indigo-900",
    },
    {
      key: "completed",
      label: "Completed",
      shortLabel: "Done",
      value: stats?.completed ?? 0,
      filterStatus: "COMPLETED",
      icon: CheckCircle2,
      idleClass:
        "border-emerald-200/80 bg-emerald-50/55 hover:bg-emerald-50/90",
      activeClass: "border-emerald-400 bg-emerald-100/80",
      iconWrap: "bg-emerald-100/80 text-emerald-600",
      valueColor: "text-emerald-900",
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
            className={`flex flex-col items-center justify-center rounded-2xl border px-2 py-2.5 text-center shadow-2xs ring-0 transition focus:outline-none focus:ring-0 lg:flex-row lg:items-center lg:justify-between lg:px-4 lg:py-3.5 lg:text-left ${
              isSelected ? card.activeClass : card.idleClass
            }`}
          >
            <div className="flex flex-col items-center lg:items-start">
              <span className="line-clamp-1 text-[11px] font-semibold text-slate-600">
                <span className="lg:hidden">{card.shortLabel}</span>
                <span className="hidden lg:inline">{card.label}</span>
              </span>

              {isLoading ? (
                <div className="mt-1 h-5 w-8 animate-pulse rounded bg-white/80 lg:w-9" />
              ) : (
                <span
                  className={`mt-0.5 text-base font-extrabold tabular-nums lg:text-lg ${card.valueColor}`}
                >
                  {card.value}
                </span>
              )}
            </div>

            <div
              className={`hidden h-9 w-9 shrink-0 items-center justify-center rounded-xl lg:flex ${card.iconWrap}`}
            >
              <Icon className="h-4 w-4" />
            </div>
          </button>
        );
      })}
    </div>
  );
}
