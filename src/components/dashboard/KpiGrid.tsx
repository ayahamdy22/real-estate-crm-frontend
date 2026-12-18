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
      cardStyle: "border-brand-200/80 bg-brand-50/70 hover:border-brand-400/70",
      iconBg: "bg-white/90 text-brand-600 ring-1 ring-brand-200/70",
      valueColor: "text-brand-950",
      labelColor: "text-brand-700/80 group-hover:text-brand-900",
      link: "/leads",
    },
    {
      label: "Won Deals",
      value: kpis.wonDeals,
      icon: Trophy,
      cardStyle:
        "border-emerald-200/80 bg-emerald-50/70 hover:border-emerald-400/70",
      iconBg: "bg-white/90 text-emerald-600 ring-1 ring-emerald-200/70",
      valueColor: "text-emerald-950",
      labelColor: "text-emerald-700/80 group-hover:text-emerald-900",
      link: "/leads",
    },
    {
      label: "Conversion Rate",
      value: `${kpis.conversionRate}%`,
      icon: TrendingUp,
      cardStyle: "border-sky-200/80 bg-sky-50/70 hover:border-sky-400/70",
      iconBg: "bg-white/90 text-sky-600 ring-1 ring-sky-200/70",
      valueColor: "text-sky-950",
      labelColor: "text-sky-700/80 group-hover:text-sky-900",
      link: "/leads",
    },
    {
      label: "Total Properties",
      value: kpis.totalProperties,
      icon: Building2,
      cardStyle:
        "border-violet-200/80 bg-violet-50/70 hover:border-violet-400/70",
      iconBg: "bg-white/90 text-violet-600 ring-1 ring-violet-200/70",
      valueColor: "text-violet-950",
      labelColor: "text-violet-700/80 group-hover:text-violet-900",
      link: "/properties",
    },
    {
      label: "Today's Follow-ups",
      value: kpis.todayFollowUps,
      icon: CalendarClock,
      cardStyle: "border-amber-200/80 bg-amber-50/70 hover:border-amber-400/70",
      iconBg: "bg-white/90 text-amber-600 ring-1 ring-amber-200/70",
      valueColor: "text-amber-950",
      labelColor: "text-amber-700/80 group-hover:text-amber-900",
      link: "/follow-ups",
    },
    {
      label: "Overdue Follow-ups",
      value: kpis.overdueFollowUps,
      icon: AlertCircle,
      cardStyle: hasOverdue
        ? "border-rose-200/90 bg-rose-50/80 hover:border-rose-400/80"
        : "border-slate-200/80 bg-slate-50/80 hover:border-slate-300",
      iconBg: hasOverdue
        ? "bg-white/90 text-rose-600 ring-1 ring-rose-200/80"
        : "bg-white/90 text-slate-500 ring-1 ring-slate-200/80",
      valueColor: hasOverdue ? "text-rose-700" : "text-slate-700",
      labelColor: hasOverdue
        ? "text-rose-700/85 group-hover:text-rose-900"
        : "text-slate-500 group-hover:text-slate-700",
      link: "/follow-ups",
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3 xl:grid-cols-6">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <Link
            key={card.label}
            to={card.link}
            className={`group flex min-w-0 flex-col items-center justify-center rounded-2xl border p-4 text-center shadow-2xs transition hover:shadow-md sm:p-5 ${card.cardStyle}`}
          >
            <div
              className={`flex h-10 w-10 items-center justify-center rounded-xl sm:h-11 sm:w-11 ${card.iconBg}`}
            >
              <Icon className="h-5 w-5" />
            </div>

            <p
              className={`mt-3 text-xl font-bold tracking-tight tabular-nums sm:text-2xl ${card.valueColor}`}
            >
              {card.value}
            </p>
            <p
              className={`mt-1 w-full truncate text-[11px] font-semibold sm:text-xs ${card.labelColor}`}
            >
              {card.label}
            </p>
          </Link>
        );
      })}
    </div>
  );
}
