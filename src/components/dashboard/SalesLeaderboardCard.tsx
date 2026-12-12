import { Trophy } from "lucide-react";
import { type SalesLeaderboardItem } from "../../store/slices/analyticsApiSlice";

interface SalesLeaderboardCardProps {
  agents: SalesLeaderboardItem[];
  isLoading: boolean;
}

export default function SalesLeaderboardCard({
  agents,
  isLoading,
}: SalesLeaderboardCardProps) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs">
      <div className="mb-5 flex items-center justify-between">
        <div>
          <h2 className="text-base font-bold text-slate-900">
            Sales Team Leaderboard
          </h2>
          <p className="text-xs text-slate-500">
            Ranked by closed deals and lead conversion
          </p>
        </div>
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
          <Trophy className="h-5 w-5" />
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-12 animate-pulse rounded-xl bg-slate-100"
            />
          ))}
        </div>
      ) : agents.length === 0 ? (
        <p className="py-8 text-center text-xs text-slate-400">
          No active sales agents found.
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-100 text-xs font-semibold uppercase tracking-wider text-slate-400">
                <th className="pb-3 pr-3">Agent</th>
                <th className="px-3 pb-3 text-center">Leads</th>
                <th className="px-3 pb-3 text-center">Won</th>
                <th className="pl-3 pb-3 text-right">Conv. Rate</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {agents.map((agent, index) => (
                <tr key={agent.userId} className="hover:bg-slate-50/70">
                  <td className="py-3 pr-3">
                    <div className="flex items-center gap-2.5">
                      <span
                        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                          index === 0
                            ? "bg-amber-100 text-amber-700"
                            : index === 1
                              ? "bg-slate-200 text-slate-700"
                              : index === 2
                                ? "bg-orange-100 text-orange-700"
                                : "bg-slate-100 text-slate-500"
                        }`}
                      >
                        {index + 1}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-slate-900">
                          {agent.name}
                        </p>
                        <p className="truncate text-[11px] text-slate-400">
                          {agent.totalInteractions === 1
                            ? "1 activity"
                            : `${agent.totalInteractions} activities`}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-3 py-3 text-center font-medium text-slate-700">
                    {agent.totalLeads}
                  </td>
                  <td className="px-3 py-3 text-center">
                    <span className="inline-flex rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-700">
                      {agent.wonDeals}
                    </span>
                  </td>
                  <td className="pl-3 py-3 text-right font-semibold text-brand-600">
                    {agent.conversionRate}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
