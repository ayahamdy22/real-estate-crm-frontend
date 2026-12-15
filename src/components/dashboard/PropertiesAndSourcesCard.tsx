import { type LeadBySourceStat } from "../../store/slices/analyticsApiSlice";
import { type PropertyStatus } from "../../store/slices/propertiesApiSlice";
import { PROPERTY_STATUS_CONFIG } from "../../common/constants";

interface PropertiesAndSourcesCardProps {
  propertiesBreakdown: Record<PropertyStatus, number>;
  totalProperties: number;
  leadsBySource: LeadBySourceStat[];
  totalLeads: number;
}

const DASHBOARD_PROPERTY_STATUSES: {
  key: PropertyStatus;
  labelOverride?: string;
}[] = [
  { key: "AVAILABLE" },
  { key: "RESERVED" },
  { key: "SOLD", labelOverride: "Sold / Closed" },
];

export default function PropertiesAndSourcesCard({
  propertiesBreakdown,
  totalProperties,
  leadsBySource,
  totalLeads,
}: PropertiesAndSourcesCardProps) {
  const sortedSources = [...leadsBySource].sort((a, b) => b.count - a.count);

  return (
    <div className="flex flex-col justify-between gap-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs">
      {/* Properties Inventory Breakdown */}
      <div>
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Properties Status
            </h2>
            <p className="text-xs text-slate-500">
              Current inventory availability
            </p>
          </div>
          <span className="text-xs font-semibold text-slate-500">
            {totalProperties} Units
          </span>
        </div>

        <div className="grid grid-cols-3 gap-3">
          {DASHBOARD_PROPERTY_STATUSES.map(({ key, labelOverride }) => {
            const config = PROPERTY_STATUS_CONFIG[key];
            return (
              <div
                key={key}
                className={`rounded-xl border p-3 text-center ${config.cardStyle}`}
              >
                <p className="text-xl font-bold">
                  {propertiesBreakdown[key] || 0}
                </p>
                <p className="mt-0.5 text-[11px] font-semibold uppercase tracking-wide">
                  {labelOverride || config.label}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Leads by Source */}
      <div className="border-t border-slate-100 pt-5">
        <div className="mb-3">
          <h3 className="text-sm font-bold text-slate-900">Leads by Source</h3>
          <p className="text-xs text-slate-500">Top acquisition channels</p>
        </div>

        {sortedSources.length === 0 ? (
          <p className="py-4 text-center text-xs text-slate-400">
            No lead sources recorded yet.
          </p>
        ) : (
          <div className="space-y-3">
            {sortedSources.slice(0, 5).map((source) => {
              const pct =
                totalLeads > 0
                  ? Math.round((source.count / totalLeads) * 100)
                  : 0;
              return (
                <div
                  key={source.sourceId ?? "unassigned"}
                  className="flex items-center justify-between gap-3 text-xs"
                >
                  <span className="truncate font-medium text-slate-700">
                    {source.sourceName}
                  </span>
                  <div className="flex shrink-0 items-center gap-2.5">
                    <div className="h-1.5 w-24 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-brand-600"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span className="w-14 text-right font-semibold text-slate-600">
                      {source.count} ({pct}%)
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
