import { RefreshCw, AlertTriangle } from "lucide-react";
import {
  useGetDashboardOverviewQuery,
  useGetSalesPerformanceQuery,
} from "../../store/slices/analyticsApiSlice";
import { useAppSelector } from "../../store/store";
import KpiGrid from "../../components/dashboard/KpiGrid";
import LeadsPipelineCard from "../../components/dashboard/LeadsPipelineCard";
import PropertiesAndSourcesCard from "../../components/dashboard/PropertiesAndSourcesCard";
import RecentInteractionsCard from "../../components/dashboard/RecentInteractionsCard";
import SalesLeaderboardCard from "../../components/dashboard/SalesLeaderboardCard";

export default function DashboardPage() {
  const { user } = useAppSelector((state) => state.auth);
  const canViewLeaderboard =
    user?.role === "OWNER" ||
    user?.role === "ADMIN" ||
    user?.role === "SALES_MANAGER";

  const {
    data: overview,
    isLoading,
    isFetching,
    isError,
    refetch,
  } = useGetDashboardOverviewQuery();

  const {
    data: leaderboardData,
    isLoading: isLeaderboardLoading,
    isFetching: isLeaderboardFetching,
    refetch: refetchLeaderboard,
  } = useGetSalesPerformanceQuery(undefined, {
    skip: !canViewLeaderboard,
  });

  const isRefreshing = isFetching || isLeaderboardFetching;

  const handleRefresh = () => {
    refetch();
    if (canViewLeaderboard) {
      refetchLeaderboard();
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-56 animate-pulse rounded-lg bg-slate-200" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div
              key={n}
              className="h-28 animate-pulse rounded-2xl border border-slate-200 bg-white"
            />
          ))}
        </div>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="h-80 animate-pulse rounded-2xl border border-slate-200 bg-white" />
          <div className="h-80 animate-pulse rounded-2xl border border-slate-200 bg-white" />
        </div>
      </div>
    );
  }

  if (isError || !overview) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-rose-200 bg-rose-50/60 p-10 text-center">
        <AlertTriangle className="h-10 w-10 text-rose-600" />
        <h2 className="mt-3 text-base font-bold text-slate-900">
          Failed to load dashboard analytics
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Please check your connection and try refreshing.
        </p>
        <button
          type="button"
          onClick={handleRefresh}
          disabled={isRefreshing}
          className="mt-4 inline-flex items-center gap-2 rounded-xl bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-60"
        >
          <RefreshCw
            className={`h-4 w-4 ${isRefreshing ? "animate-spin" : ""}`}
          />
          <span>{isRefreshing ? "Retrying..." : "Retry"}</span>
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              Dashboard Overview
            </h1>
            <span className="rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-semibold text-brand-700">
              {overview.scope === "PERSONAL"
                ? "My Performance"
                : "Company Wide"}
            </span>
          </div>
          <p className="mt-1 text-sm text-slate-500">
            Real-time snapshot of your leads, properties, and follow-up tasks.
          </p>
        </div>

        <button
          type="button"
          onClick={handleRefresh}
          disabled={isRefreshing}
          className="inline-flex items-center gap-2 self-start rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-2xs transition hover:bg-slate-50 disabled:opacity-60 sm:self-auto"
        >
          <RefreshCw
            className={`h-3.5 w-3.5 ${isRefreshing ? "animate-spin text-brand-600" : ""}`}
          />
          <span>{isRefreshing ? "Refreshing..." : "Refresh Data"}</span>
        </button>
      </div>

      {/* 6 KPI Cards */}
      <KpiGrid kpis={overview.kpis} />

      {/* Pipeline & Properties/Sources Charts */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <LeadsPipelineCard
          pipeline={overview.leadsPipeline}
          totalLeads={overview.kpis.totalLeads}
        />
        <PropertiesAndSourcesCard
          propertiesBreakdown={overview.propertiesBreakdown}
          totalProperties={overview.kpis.totalProperties}
          leadsBySource={overview.leadsBySource}
          totalLeads={overview.kpis.totalLeads}
        />
      </div>

      {/* Bottom Section: Recent Interactions + Sales Leaderboard (for Managers) */}
      <div
        className={`grid grid-cols-1 gap-6 ${
          canViewLeaderboard ? "lg:grid-cols-2" : ""
        }`}
      >
        <RecentInteractionsCard interactions={overview.recentInteractions} />
        {canViewLeaderboard && (
          <SalesLeaderboardCard
            agents={leaderboardData?.data || []}
            isLoading={isLeaderboardLoading}
          />
        )}
      </div>
    </div>
  );
}
