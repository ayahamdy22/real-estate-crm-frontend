import { LEAD_STATUS_CONFIG } from "../../common/constants";
import { type LeadStatus } from "../../store/slices/leadsApiSlice";

export type StageFilter = "ALL" | LeadStatus;

interface LeadsStageStripProps {
  stages: StageFilter[];
  selectedStatus: StageFilter;
  onSelectStatus: (stage: StageFilter) => void;
  getStageCount: (stage: StageFilter) => number | null;
}

const STAGE_STYLES: Record<
  StageFilter,
  { idle: string; active: string; badge: string }
> = {
  ALL: {
    idle: "border-brand-200 bg-brand-50/75 text-brand-800 hover:bg-brand-100/80",
    active:
      "border-brand-600 bg-brand-600 text-white shadow-xs ring-2 ring-brand-600/20",
    badge: "bg-brand-100 text-brand-800",
  },
  INQUIRY: {
    idle: "border-sky-200 bg-sky-50/80 text-sky-800 hover:bg-sky-100/80",
    active:
      "border-sky-600 bg-sky-600 text-white shadow-xs ring-2 ring-sky-600/20",
    badge: "bg-sky-100 text-sky-800",
  },
  QUALIFIED: {
    idle: "border-indigo-200 bg-indigo-50/80 text-indigo-800 hover:bg-indigo-100/80",
    active:
      "border-indigo-600 bg-indigo-600 text-white shadow-xs ring-2 ring-indigo-600/20",
    badge: "bg-indigo-100 text-indigo-800",
  },
  SERIOUS: {
    idle: "border-violet-200 bg-violet-50/80 text-violet-800 hover:bg-violet-100/80",
    active:
      "border-violet-600 bg-violet-600 text-white shadow-xs ring-2 ring-violet-600/20",
    badge: "bg-violet-100 text-violet-800",
  },
  VIEWING: {
    idle: "border-cyan-200 bg-cyan-50/80 text-cyan-800 hover:bg-cyan-100/80",
    active:
      "border-cyan-600 bg-cyan-600 text-white shadow-xs ring-2 ring-cyan-600/20",
    badge: "bg-cyan-100 text-cyan-800",
  },
  NEGOTIATION: {
    idle: "border-amber-200 bg-amber-50/85 text-amber-800 hover:bg-amber-100/85",
    active:
      "border-amber-500 bg-amber-500 text-white shadow-xs ring-2 ring-amber-500/25",
    badge: "bg-amber-100 text-amber-800",
  },
  WON: {
    idle: "border-emerald-200 bg-emerald-50/85 text-emerald-800 hover:bg-emerald-100/85",
    active:
      "border-emerald-600 bg-emerald-600 text-white shadow-xs ring-2 ring-emerald-600/20",
    badge: "bg-emerald-100 text-emerald-800",
  },
  LOST: {
    idle: "border-rose-200 bg-rose-50/80 text-rose-800 hover:bg-rose-100/80",
    active:
      "border-rose-600 bg-rose-600 text-white shadow-xs ring-2 ring-rose-600/20",
    badge: "bg-rose-100 text-rose-800",
  },
  ARCHIVED: {
    idle: "border-slate-300 bg-slate-100/85 text-slate-700 hover:bg-slate-200/80",
    active:
      "border-slate-600 bg-slate-600 text-white shadow-xs ring-2 ring-slate-600/20",
    badge: "bg-slate-200 text-slate-700",
  },
};

export default function LeadsStageStrip({
  stages,
  selectedStatus,
  onSelectStatus,
  getStageCount,
}: LeadsStageStripProps) {
  return (
    <div className="flex gap-1.5 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden lg:gap-2 lg:pb-0">
      {stages.map((stage) => {
        const isActive = selectedStatus === stage;
        const count = getStageCount(stage);
        const label = stage === "ALL" ? "All" : LEAD_STATUS_CONFIG[stage].label;
        const style = STAGE_STYLES[stage] ?? STAGE_STYLES.ALL;

        return (
          <button
            key={stage}
            type="button"
            onClick={() => onSelectStatus(stage)}
            className={`flex shrink-0 flex-col items-center justify-center rounded-xl border px-2.5 py-1.5 text-center transition lg:h-9 lg:min-w-0 lg:flex-1 lg:flex-row lg:gap-1.5 lg:px-2.5 lg:py-0 ${
              isActive ? style.active : style.idle
            }`}
          >
            <span className="text-[11px] leading-tight font-semibold whitespace-nowrap lg:text-xs">
              {label}
            </span>
            {count !== null && (
              <span
                className={`mt-0.5 rounded-full px-1.5 text-[10px] leading-tight font-bold tabular-nums lg:mt-0 lg:text-[11px] ${
                  isActive ? "bg-white/25 text-white" : style.badge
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
