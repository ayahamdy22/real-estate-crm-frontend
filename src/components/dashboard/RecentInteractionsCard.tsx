import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { type RecentInteractionItem } from "../../store/slices/analyticsApiSlice";
import { getInteractionConfig } from "../../common/constants";

interface RecentInteractionsCardProps {
  interactions: RecentInteractionItem[];
}

export default function RecentInteractionsCard({
  interactions,
}: RecentInteractionsCardProps) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs">
      <div className="mb-5 flex items-center justify-between">
        <div>
          <h2 className="text-base font-bold text-slate-900">
            Recent Interactions
          </h2>
          <p className="text-xs text-slate-500">
            Latest logged calls, meetings, and notes
          </p>
        </div>
        <Link
          to="/leads"
          className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600 hover:text-brand-700"
        >
          <span>View Leads</span>
          <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {interactions.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-200 py-10 text-center">
          <p className="text-sm font-medium text-slate-500">
            No interactions logged yet
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Activities logged on lead profiles will appear here.
          </p>
        </div>
      ) : (
        <div className="divide-y divide-slate-100">
          {interactions.map((item) => {
            const { Icon, badgeStyle } = getInteractionConfig(item.type);
            return (
              <div
                key={item.id}
                className="flex items-start gap-3.5 py-3.5 first:pt-0 last:pb-0"
              >
                <div
                  className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${badgeStyle}`}
                >
                  <Icon className="h-4 w-4" />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Link
                      to={`/leads/${item.lead.id}`}
                      className="truncate text-sm font-semibold text-slate-900 hover:text-brand-600"
                    >
                      {item.lead.name}
                    </Link>
                    <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-semibold uppercase text-slate-600">
                      {item.type.replace(/_/g, " ")}
                    </span>
                  </div>

                  <p className="mt-1 line-clamp-2 text-xs text-slate-600">
                    {item.content}
                  </p>

                  <div className="mt-1.5 flex items-center gap-2 text-[11px] text-slate-400">
                    <span>By {item.user.name}</span>
                    <span>•</span>
                    <span>
                      {new Date(item.createdAt).toLocaleDateString(undefined, {
                        month: "short",
                        day: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
