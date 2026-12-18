import { LEAD_STATUS_CONFIG, LEAD_STAGES_ORDER } from "../../common/constants";

interface LeadsPipelineCardProps {
  pipeline: Record<string, number>;
  totalLeads: number;
}

export default function LeadsPipelineCard({
  pipeline,
  totalLeads,
}: LeadsPipelineCardProps) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs sm:p-6">
      <div className="mb-4 flex items-center justify-between gap-2 sm:mb-5">
        <div className="min-w-0">
          <h2 className="truncate text-sm font-bold text-slate-900 sm:text-base">
            Leads Pipeline
          </h2>
          <p className="text-xs text-slate-500">
            Distribution across sales funnel stages
          </p>
        </div>
        <span className="shrink-0 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700 sm:px-3">
          {totalLeads} Total
        </span>
      </div>

      <div className="space-y-3 sm:space-y-4">
        {LEAD_STAGES_ORDER.map((stageKey) => {
          const stage = LEAD_STATUS_CONFIG[stageKey];
          const count = pipeline[stageKey] || 0;
          const percentage =
            totalLeads > 0 ? Math.round((count / totalLeads) * 100) : 0;

          return (
            <div key={stageKey} className="space-y-1.5">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span
                  className={`truncate rounded-md border px-2 py-0.5 font-semibold ${stage.badge}`}
                >
                  {stage.label}
                </span>
                <span className="shrink-0 font-medium text-slate-600">
                  {count}{" "}
                  <span className="text-slate-400">({percentage}%)</span>
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${stage.bar}`}
                  style={{ width: `${percentage}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
