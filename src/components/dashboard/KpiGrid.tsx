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
  const cards = [
    {
      label: "Total Leads",
      value: kpis.totalLeads,
      icon: Users,
      iconBg: "bg-brand-50 text-brand-600",
      link: "/leads",
    },
    {
      label: "Won Deals",
      value: kpis.wonDeals,
      icon: Trophy,
      iconBg: "bg-emerald-50 text-emerald-600",
      link: "/leads",
    },
    {
      label: "Conversion Rate",
      value: `${kpis.conversionRate}%`,
      icon: TrendingUp,
      iconBg: "bg-sky-50 text-sky-600",
      link: "/leads",
    },
    {
      label: "Total Properties",
      value: kpis.totalProperties,
      icon: Building2,
      iconBg: "bg-violet-50 text-violet-600",
      link: "/properties",
    },
    {
      label: "Today's Follow-ups",
      value: kpis.todayFollowUps,
      icon: CalendarClock,
      iconBg: "bg-amber-50 text-amber-600",
      link: "/follow-ups",
    },
    {
      label: "Overdue Follow-ups",
      value: kpis.overdueFollowUps,
      icon: AlertCircle,
      iconBg:
        kpis.overdueFollowUps > 0
          ? "bg-rose-50 text-rose-600"
          : "bg-slate-100 text-slate-500",
      valueColor:
        kpis.overdueFollowUps > 0 ? "text-rose-600" : "text-slate-900",
      link: "/follow-ups",
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <Link
            key={card.label}
            to={card.link}
            className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs transition hover:border-brand-500/40 hover:shadow-md"
          >
            <div className="flex items-center justify-between">
              <div
                className={`flex h-10 w-10 items-center justify-center rounded-xl ${card.iconBg}`}
              >
                <Icon className="h-5 w-5" />
              </div>
            </div>
            <div className="mt-4">
              <p
                className={`text-2xl font-bold tracking-tight ${
                  card.valueColor || "text-slate-900"
                }`}
              >
                {card.value}
              </p>
              <p className="mt-1 text-xs font-medium text-slate-500 group-hover:text-slate-700">
                {card.label}
              </p>
            </div>
          </Link>
        );
      })}
    </div>
  );
}
