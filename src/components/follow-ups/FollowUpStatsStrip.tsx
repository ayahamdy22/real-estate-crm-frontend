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
    value: number;
    filterStatus: FollowUpStatus;
    icon: typeof Clock;
    iconWrap: string;
    activeRing: string;
  }> = [
    {
      key: "overdue",
      label: "Overdue",
      value: stats?.overdue ?? 0,
      filterStatus: "OVERDUE",
      icon: AlertTriangle,
      iconWrap: "bg-rose-50 text-rose-600",
      activeRing: "border-rose-400 ring-2 ring-rose-500/15",
    },
    {
      key: "dueToday",
      label: "Due Today",
      value: stats?.dueToday ?? 0,
      filterStatus: "PENDING",
      icon: CalendarClock,
      iconWrap: "bg-amber-50 text-amber-600",
      activeRing: "border-amber-400 ring-2 ring-amber-500/15",
    },
    {
      key: "pending",
      label: "Upcoming Pending",
      value: stats?.pending ?? 0,
      filterStatus: "PENDING",
      icon: Clock,
      iconWrap: "bg-brand-50 text-brand-600",
      activeRing: "border-brand-400 ring-2 ring-brand-500/15",
    },
    {
      key: "completed",
      label: "Completed",
      value: stats?.completed ?? 0,
      filterStatus: "COMPLETED",
      icon: CheckCircle2,
      iconWrap: "bg-emerald-50 text-emerald-600",
      activeRing: "border-emerald-400 ring-2 ring-emerald-500/15",
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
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
            className={`flex items-center justify-between rounded-2xl border bg-white p-4 text-left shadow-2xs transition hover:shadow-sm ${
              isSelected ? card.activeRing : "border-slate-200"
            }`}
          >
            <div>
              <p className="text-xs font-semibold text-slate-500">
                {card.label}
              </p>
              {isLoading ? (
                <div className="mt-1.5 h-6 w-12 animate-pulse rounded-md bg-slate-100" />
              ) : (
                <p className="mt-1 text-xl font-bold text-slate-900">
                  {card.value}
                </p>
              )}
            </div>

            <div
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${card.iconWrap}`}
            >
              <Icon className="h-5 w-5" />
            </div>
          </button>
        );
      })}
    </div>
  );
}
