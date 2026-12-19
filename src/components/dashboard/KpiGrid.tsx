import { Link } from "react-router-dom";
import {
  Users,
  Trophy,
  TrendingUp,
  Building2,
  CalendarClock,
  AlertCircle,
  type LucideIcon,
} from "lucide-react";
import { type DashboardKpis } from "../../store/slices/analyticsApiSlice";

interface KpiGridProps {
  kpis: DashboardKpis;
}

interface KpiCard {
  label: string;
  value: string | number;
  icon: LucideIcon;
  iconWrap: string;
  valueColor: string;
  hoverBorder: string;
  /** Replaces the default white surface when the card needs attention */
  attention?: string;
  link: string;
}

export default function KpiGrid({ kpis }: KpiGridProps) {
  const hasOverdue = kpis.overdueFollowUps > 0;

  const cards: KpiCard[] = [
    {
      label: "Total leads",
      value: kpis.totalLeads,
      icon: Users,
      iconWrap: "bg-indigo-50 text-indigo-600",
      valueColor: "text-slate-900",
      hoverBorder: "hover:border-indigo-300",
      link: "/leads",
    },
    {
      label: "Won deals",
      value: kpis.wonDeals,
      icon: Trophy,
      iconWrap: "bg-emerald-50 text-emerald-600",
      valueColor: "text-slate-900",
      hoverBorder: "hover:border-emerald-300",
      link: "/leads",
    },
    {
      label: "Conversion rate",
      value: `${kpis.conversionRate}%`,
      icon: TrendingUp,
      iconWrap: "bg-sky-50 text-sky-600",
      valueColor: "text-slate-900",
      hoverBorder: "hover:border-sky-300",
      link: "/leads",
    },
    {
      label: "Properties",
      value: kpis.totalProperties,
      icon: Building2,
      iconWrap: "bg-violet-50 text-violet-600",
      valueColor: "text-slate-900",
      hoverBorder: "hover:border-violet-300",
      link: "/properties",
    },
    {
      label: "Today's follow-ups",
      value: kpis.todayFollowUps,
      icon: CalendarClock,
      iconWrap: "bg-amber-50 text-amber-600",
      valueColor: "text-slate-900",
      hoverBorder: "hover:border-amber-300",
      link: "/follow-ups",
    },
    {
      // Only tinted when there is something overdue
      label: "Overdue tasks",
      value: kpis.overdueFollowUps,
      icon: AlertCircle,
      iconWrap: hasOverdue
        ? "bg-rose-100 text-rose-600"
        : "bg-slate-100 text-slate-400",
      valueColor: hasOverdue ? "text-rose-700" : "text-slate-900",
      hoverBorder: hasOverdue
        ? "hover:border-rose-300"
        : "hover:border-slate-300",
      attention: hasOverdue ? "border-rose-200 bg-rose-50/60" : undefined,
      link: "/follow-ups",
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 2xl:grid-cols-6">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <Link
            key={card.label}
            to={card.link}
            aria-label={`${card.label}: ${card.value}`}
            className={`group relative flex min-w-0 flex-col justify-between gap-3 rounded-2xl border p-4 shadow-2xs transition hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-300 sm:min-h-0 sm:flex-row sm:items-center sm:justify-start sm:gap-3.5 ${
              card.attention ?? "border-slate-200 bg-white"
            } ${card.hoverBorder}`}
          >
            {/* Icon: top-right on mobile, left of the text from sm up */}
            <div
              className={`absolute top-3.5 right-3.5 flex h-8 w-8 items-center justify-center rounded-lg sm:static sm:h-11 sm:w-11 sm:shrink-0 sm:rounded-xl ${card.iconWrap}`}
            >
              <Icon className="h-4 w-4 sm:h-5 sm:w-5" aria-hidden="true" />
            </div>

            <div className="min-w-0 flex-1 pr-10 sm:order-2 sm:pr-0">
              <p className="line-clamp-2 min-h-8 text-xs leading-4 font-medium text-slate-500 sm:min-h-0 sm:text-[13px]">
                {card.label}
              </p>
              <p
                className={`mt-1.5 text-2xl leading-none font-bold tracking-tight tabular-nums sm:mt-1 sm:text-[26px] ${card.valueColor}`}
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
