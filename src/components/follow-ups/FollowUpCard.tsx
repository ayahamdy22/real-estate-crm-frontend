import { Link } from "react-router-dom";
import {
  Clock,
  CheckCircle2,
  XCircle,
  Phone,
  MessageCircle,
  UserCheck,
  ExternalLink,
  AlertTriangle,
  CalendarClock,
  Loader2,
} from "lucide-react";
import {
  type FollowUp,
  type FollowUpStatus,
} from "../../store/slices/followUpsApiSlice";
import {
  FOLLOW_UP_STATUS_CONFIG,
  LEAD_STATUS_CONFIG,
} from "../../common/constants";
import { formatDateTime } from "../../common/utils";
import { useState } from "react";

interface FollowUpCardProps {
  followUp: FollowUp;
  isRowBusy: boolean;
  onStatusChange: (id: number, status: FollowUpStatus) => void;
  onReschedule: (followUp: FollowUp) => void;
}

function formatWhatsAppPhone(phone?: string): string {
  if (!phone) return "";
  const digits = phone.replace(/[^\d]/g, "");
  if (!digits) return "";
  if (digits.startsWith("00")) return digits.slice(2);
  if (digits.startsWith("0") && digits.length === 11) {
    return `20${digits.slice(1)}`;
  }
  return digits;
}

export default function FollowUpCard({
  followUp,
  isRowBusy,
  onStatusChange,
  onReschedule,
}: FollowUpCardProps) {
  const [nowMs] = useState(() => Date.now());
  const isDuePast =
    (followUp.status === "PENDING" || followUp.status === "OVERDUE") &&
    new Date(followUp.dueAt).getTime() < nowMs;

  const effectiveStatus: FollowUpStatus =
    followUp.status === "PENDING" && isDuePast ? "OVERDUE" : followUp.status;

  const statusCfg =
    FOLLOW_UP_STATUS_CONFIG[effectiveStatus] || FOLLOW_UP_STATUS_CONFIG.PENDING;

  const isActionable =
    effectiveStatus === "PENDING" || effectiveStatus === "OVERDUE";

  const isOverdue = effectiveStatus === "OVERDUE";

  const whatsappNumber = formatWhatsAppPhone(followUp.lead?.phone);

  const leadStageCfg = followUp.lead?.status
    ? LEAD_STATUS_CONFIG[
        followUp.lead.status as keyof typeof LEAD_STATUS_CONFIG
      ]
    : null;

  return (
    <div
      className={`flex flex-col justify-between gap-4 rounded-2xl border bg-white p-5 shadow-2xs transition hover:shadow-md sm:flex-row sm:items-center ${
        isOverdue
          ? "border-rose-200 bg-rose-50/20"
          : "border-slate-200 hover:border-brand-500/40"
      }`}
    >
      {/* Left: Time, Note & Lead Info */}
      <div className="flex min-w-0 items-start gap-3.5">
        <div
          className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
            followUp.status === "COMPLETED"
              ? "bg-emerald-50 text-emerald-600"
              : isOverdue
                ? "bg-rose-100 text-rose-600"
                : followUp.status === "CANCELLED"
                  ? "bg-slate-100 text-slate-400"
                  : "bg-amber-50 text-amber-600"
          }`}
        >
          {followUp.status === "COMPLETED" ? (
            <CheckCircle2 className="h-5 w-5" />
          ) : isOverdue ? (
            <AlertTriangle className="h-5 w-5" />
          ) : (
            <Clock className="h-5 w-5" />
          )}
        </div>

        <div className="min-w-0 space-y-1.5">
          {/* Status Badge + Due Date */}
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${statusCfg.badge}`}
            >
              <span className={`h-1.5 w-1.5 rounded-full ${statusCfg.dot}`} />
              {statusCfg.label}
            </span>

            <span
              className={`text-xs font-semibold ${
                isOverdue ? "text-rose-600" : "text-slate-600"
              }`}
            >
              Due: {formatDateTime(followUp.dueAt)}
            </span>
          </div>

          {/* Reminder Note */}
          <p
            className={`text-sm font-bold ${
              followUp.status === "COMPLETED" || followUp.status === "CANCELLED"
                ? "text-slate-400 line-through"
                : "text-slate-900"
            }`}
          >
            {followUp.notes || "Scheduled client follow-up"}
          </p>

          {/* Lead & Assigned Agent Meta */}
          <div className="flex flex-wrap items-center gap-3 pt-0.5 text-xs text-slate-500">
            {followUp.lead && (
              <>
                <Link
                  to={`/leads/${followUp.lead.id}`}
                  className="inline-flex items-center gap-1 font-bold text-brand-600 hover:underline"
                >
                  <span>{followUp.lead.name}</span>
                  <ExternalLink className="h-3 w-3" />
                </Link>

                {leadStageCfg && (
                  <span
                    className={`rounded-md border px-2 py-0.5 text-[10px] font-semibold ${leadStageCfg.badge}`}
                  >
                    {leadStageCfg.label}
                  </span>
                )}

                <a
                  href={`tel:${followUp.lead.phone}`}
                  className="inline-flex items-center gap-1 hover:text-slate-800"
                >
                  <Phone className="h-3 w-3 text-slate-400" />
                  <span dir="ltr">{followUp.lead.phone}</span>
                </a>

                {whatsappNumber && (
                  <a
                    href={`https://wa.me/${whatsappNumber}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2 py-0.5 font-semibold text-emerald-700 hover:bg-emerald-100"
                  >
                    <MessageCircle className="h-3 w-3" />
                    <span>WhatsApp</span>
                  </a>
                )}
              </>
            )}

            {followUp.user && (
              <span className="inline-flex items-center gap-1 text-slate-400">
                <UserCheck className="h-3 w-3" />
                <span>{followUp.user.name}</span>
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Right: Quick Action Buttons */}
      {isActionable && (
        <div className="flex shrink-0 flex-wrap items-center gap-2 self-end sm:self-center">
          <button
            type="button"
            disabled={isRowBusy}
            onClick={() => onReschedule(followUp)}
            title="Reschedule or edit reminder"
            className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:border-brand-300 hover:bg-brand-50/40 hover:text-brand-700 disabled:opacity-50"
          >
            <CalendarClock className="h-3.5 w-3.5" />
            <span>Reschedule</span>
          </button>

          <button
            type="button"
            disabled={isRowBusy}
            onClick={() => onStatusChange(followUp.id, "COMPLETED")}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white shadow-2xs transition hover:bg-emerald-700 disabled:opacity-50"
          >
            {isRowBusy ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <CheckCircle2 className="h-3.5 w-3.5" />
            )}
            <span>Complete</span>
          </button>

          <button
            type="button"
            disabled={isRowBusy}
            onClick={() => onStatusChange(followUp.id, "CANCELLED")}
            title="Cancel follow-up"
            className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 hover:text-rose-600 disabled:opacity-50"
          >
            <XCircle className="h-3.5 w-3.5" />
            <span>Cancel</span>
          </button>
        </div>
      )}
    </div>
  );
}
