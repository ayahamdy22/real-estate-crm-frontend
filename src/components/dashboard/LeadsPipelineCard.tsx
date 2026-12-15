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
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs">
      <div className="mb-5 flex items-center justify-between">
        <div>
          <h2 className="text-base font-bold text-slate-900">Leads Pipeline</h2>
          <p className="text-xs text-slate-500">
            Distribution across sales funnel stages
          </p>
        </div>
        <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
          {totalLeads} Total
        </span>
      </div>

      <div className="space-y-4">
        {LEAD_STAGES_ORDER.map((stageKey) => {
          const stage = LEAD_STATUS_CONFIG[stageKey];
          const count = pipeline[stageKey] || 0;
          const percentage =
            totalLeads > 0 ? Math.round((count / totalLeads) * 100) : 0;

          return (
            <div key={stageKey} className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span
                  className={`rounded-md border px-2 py-0.5 font-semibold ${stage.badge}`}
                >
                  {stage.label}
                </span>
                <span className="font-medium text-slate-600">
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
