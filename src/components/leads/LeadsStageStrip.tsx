import { LEAD_STATUS_CONFIG } from "../../common/constants";
import { type LeadStatus } from "../../store/slices/leadsApiSlice";

export type StageFilter = "ALL" | LeadStatus;

interface LeadsStageStripProps {
  stages: StageFilter[];
  selectedStatus: StageFilter;
  onSelectStatus: (stage: StageFilter) => void;
  getStageCount: (stage: StageFilter) => number | null;
}

export default function LeadsStageStrip({
  stages,
  selectedStatus,
  onSelectStatus,
  getStageCount,
}: LeadsStageStripProps) {
  return (
    <div
      role="tablist"
      aria-label="Filter leads by stage"
      className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 [scrollbar-width:none] lg:flex-wrap [&::-webkit-scrollbar]:hidden"
    >
      {stages.map((stage) => {
        const isActive = selectedStatus === stage;
        const count = getStageCount(stage);
        const label = stage === "ALL" ? "All" : LEAD_STATUS_CONFIG[stage].label;
        // Stage color appears only as a small dot; the pill itself stays neutral.
        const dot =
          stage === "ALL"
            ? "bg-slate-400"
            : (LEAD_STATUS_CONFIG[stage]?.dot ?? "bg-slate-400");

        return (
          <button
            key={stage}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onSelectStatus(stage)}
            className={`inline-flex h-9 shrink-0 items-center gap-2 rounded-full border px-3.5 text-xs font-semibold whitespace-nowrap transition focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-300 ${
              isActive
                ? "border-brand-600 bg-brand-50 text-brand-700 shadow-2xs"
                : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
            }`}
          >
            <span
              aria-hidden="true"
              className={`h-1.5 w-1.5 rounded-full ${dot}`}
            />
            <span>{label}</span>
            {count !== null && (
              <span
                className={`rounded-full px-1.5 py-px text-[11px] leading-tight font-bold tabular-nums ${
                  isActive
                    ? "bg-brand-100 text-brand-700"
                    : "bg-slate-100 text-slate-500"
                }`}
              >
                {count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
