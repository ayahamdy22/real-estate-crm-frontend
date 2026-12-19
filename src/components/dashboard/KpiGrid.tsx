import { Link } from "react-router-dom";
import {
  Users,
  Trophy,
  TrendingUp,
  Building2,
  CalendarClock,
  AlertCircle,
} from "lucide-react";
import { type DashboardKpis } from "../../store/slices/analyticsApiSlice";

interface KpiGridProps {
  kpis: DashboardKpis;
}

export default function KpiGrid({ kpis }: KpiGridProps) {
  const hasOverdue = kpis.overdueFollowUps > 0;

  const cards = [
    {
      label: "Total Leads",
      value: kpis.totalLeads,
      icon: Users,
      dot: "bg-indigo-500",
      cardStyle: "border-indigo-200/80 bg-indigo-50/40 hover:border-indigo-300",
      iconBg: "bg-indigo-100/80 text-indigo-600 ring-1 ring-indigo-200/70",
      valueColor: "text-slate-900",
      labelColor: "text-slate-600 group-hover:text-indigo-700",
      link: "/leads",
    },
    {
      label: "Won Deals",
      value: kpis.wonDeals,
      icon: Trophy,
      dot: "bg-emerald-500",
      cardStyle:
        "border-emerald-200/80 bg-emerald-50/40 hover:border-emerald-300",
      iconBg: "bg-emerald-100/80 text-emerald-600 ring-1 ring-emerald-200/70",
      valueColor: "text-slate-900",
      labelColor: "text-slate-600 group-hover:text-emerald-700",
      link: "/leads",
    },
    {
      label: "Conversion Rate",
      value: `${kpis.conversionRate}%`,
      icon: TrendingUp,
      dot: "bg-sky-500",
      cardStyle: "border-sky-200/80 bg-sky-50/40 hover:border-sky-300",
      iconBg: "bg-sky-100/80 text-sky-600 ring-1 ring-sky-200/70",
      valueColor: "text-slate-900",
      labelColor: "text-slate-600 group-hover:text-sky-700",
      link: "/leads",
    },
    {
      label: "Total Properties",
      value: kpis.totalProperties,
      icon: Building2,
      dot: "bg-violet-500",
      cardStyle: "border-violet-200/80 bg-violet-50/40 hover:border-violet-300",
      iconBg: "bg-violet-100/80 text-violet-600 ring-1 ring-violet-200/70",
      valueColor: "text-slate-900",
      labelColor: "text-slate-600 group-hover:text-violet-700",
      link: "/properties",
    },
    {
      label: "Today's Follow-ups",
      value: kpis.todayFollowUps,
      icon: CalendarClock,
      dot: "bg-amber-500",
      cardStyle: "border-amber-200/80 bg-amber-50/40 hover:border-amber-300",
      iconBg: "bg-amber-100/80 text-amber-600 ring-1 ring-amber-200/70",
      valueColor: "text-slate-900",
      labelColor: "text-slate-600 group-hover:text-amber-700",
      link: "/follow-ups",
    },
    {
      label: "Overdue Tasks",
      value: kpis.overdueFollowUps,
      icon: AlertCircle,
      dot: hasOverdue ? "bg-rose-500" : "bg-slate-400",
      cardStyle: hasOverdue
        ? "border-rose-200/90 bg-rose-50/50 hover:border-rose-300"
        : "border-slate-200 bg-white hover:border-slate-300",
      iconBg: hasOverdue
        ? "bg-rose-100/80 text-rose-600 ring-1 ring-rose-200/80"
        : "bg-slate-100 text-slate-500 ring-1 ring-slate-200/80",
      valueColor: hasOverdue ? "text-rose-700" : "text-slate-700",
      labelColor: hasOverdue
        ? "text-rose-700 group-hover:text-rose-800"
        : "text-slate-600 group-hover:text-slate-800",
      link: "/follow-ups",
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-3 2xl:grid-cols-6">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <Link
            key={card.label}
            to={card.link}
            className={`group flex min-w-0 items-center gap-3.5 rounded-2xl border bg-white p-4 shadow-2xs transition hover:-translate-y-0.5 hover:shadow-md ${card.cardStyle}`}
          >
            <div
              className={`flex h-11 w-11  sm:w-4 sm:h-4 shrink-0 items-center justify-center rounded-xl ${card.iconBg}`}
            >
              <Icon className="h-5 w-5  sm:w-2 sm:h-2" aria-hidden="true" />
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5">
                <span
                  aria-hidden="true"
                  className={`h-1.5 w-1.5 shrink-0 rounded-full ${card.dot}`}
                />
                <p
                  className={`text-[11px] font-medium leading-tight sm:text-xs xl:text-[13px] ${card.labelColor}`}
                >
                  {card.label}
                </p>
              </div>
              <p
                className={`text-lg font-bold leading-none tracking-tight tabular-nums sm:text-xl lg:text-2xl ${card.valueColor}`}
              >
                {card.value}
              </p>
            </div>
          </Link>
        );
      })}
    </div>
  );
}
