import { type LeadStatus } from "../../store/slices/leadsApiSlice";
import { LEAD_STATUS_CONFIG } from "../../common/constants";

export default function LeadStatusBadge({ status }: { status: LeadStatus }) {
  const cfg = LEAD_STATUS_CONFIG[status] || LEAD_STATUS_CONFIG.INQUIRY;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${cfg.badge}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${cfg.dot}`} />
      {cfg.label}
    </span>
  );
}
