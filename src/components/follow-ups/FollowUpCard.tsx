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
  Ban,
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
  const isCompleted = effectiveStatus === "COMPLETED";
  const isCancelled = effectiveStatus === "CANCELLED";

  const whatsappNumber = formatWhatsAppPhone(followUp.lead?.phone);

  const leadStageCfg = followUp.lead?.status
    ? LEAD_STATUS_CONFIG[
        followUp.lead.status as keyof typeof LEAD_STATUS_CONFIG
      ]
    : null;

  const accent = isCompleted
    ? "bg-emerald-500"
    : isOverdue
      ? "bg-rose-500"
      : isCancelled
        ? "bg-slate-300"
        : "bg-amber-400";

  const iconTone = isCompleted
    ? "bg-emerald-50 text-emerald-600"
    : isOverdue
      ? "bg-rose-100 text-rose-600"
      : isCancelled
        ? "bg-slate-100 text-slate-400"
        : "bg-amber-50 text-amber-600";

  const StatusIcon = isCompleted
    ? CheckCircle2
    : isOverdue
      ? AlertTriangle
      : isCancelled
        ? Ban
        : Clock;

  return (
    <article
      className={`relative overflow-hidden rounded-2xl border shadow-2xs transition hover:shadow-md ${
        isOverdue ? "border-rose-200 bg-white" : "border-slate-200 bg-white"
      }`}
    >
      {/* Status accent bar */}
      <span
        aria-hidden="true"
        className={`absolute inset-y-0 start-0 w-1 ${accent}`}
      />

      <div className="flex flex-col gap-4 p-4 ps-5 sm:p-5 sm:ps-6 lg:flex-row lg:items-center lg:justify-between">
        {/* Main info */}
        <div className="flex min-w-0 flex-1 items-start gap-3.5">
          <div
            className={`hidden h-10 w-10 shrink-0 items-center justify-center rounded-xl sm:flex ${iconTone}`}
          >
            <StatusIcon className="h-5 w-5" aria-hidden="true" />
          </div>

          <div className="min-w-0 flex-1 space-y-2">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${statusCfg.badge}`}
              >
                <span className={`h-1.5 w-1.5 rounded-full ${statusCfg.dot}`} />
                {statusCfg.label}
              </span>

              <span
                className={`inline-flex items-center gap-1 text-xs font-medium ${
                  isOverdue ? "text-rose-600" : "text-slate-500"
                }`}
              >
                <CalendarClock className="h-3.5 w-3.5" aria-hidden="true" />
                {formatDateTime(followUp.dueAt)}
              </span>
            </div>

            <p
              className={`text-sm leading-relaxed font-semibold break-words sm:text-[15px] ${
                isCompleted || isCancelled
                  ? "text-slate-400 line-through"
                  : "text-slate-900"
              }`}
            >
              {followUp.notes || "Scheduled client follow-up"}
            </p>

            {(followUp.lead || followUp.user) && (
              <div className="flex flex-wrap items-center gap-x-3 gap-y-2 pt-0.5 text-xs text-slate-500">
                {followUp.lead && (
                  <>
                    <Link
                      to={`/leads/${followUp.lead.id}`}
                      className="inline-flex max-w-full items-center gap-1 font-semibold text-brand-600 hover:underline"
                    >
                      <span className="truncate">{followUp.lead.name}</span>
                      <ExternalLink
                        className="h-3 w-3 shrink-0"
                        aria-hidden="true"
                      />
                    </Link>

                    {leadStageCfg && (
                      <span
                        className={`rounded-md border px-2 py-0.5 text-[10px] font-semibold ${leadStageCfg.badge}`}
                      >
                        {leadStageCfg.label}
                      </span>
                    )}

                    {followUp.lead.phone && (
                      <a
                        href={`tel:${followUp.lead.phone}`}
                        className="inline-flex items-center gap-1 rounded-md py-0.5 hover:text-slate-800"
                      >
                        <Phone
                          className="h-3 w-3 text-slate-400"
                          aria-hidden="true"
                        />
                        <span dir="ltr">{followUp.lead.phone}</span>
                      </a>
                    )}

                    {whatsappNumber && (
                      <a
                        href={`https://wa.me/${whatsappNumber}`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2 py-0.5 font-semibold text-emerald-700 transition hover:bg-emerald-100"
                      >
                        <MessageCircle className="h-3 w-3" aria-hidden="true" />
                        <span>WhatsApp</span>
                      </a>
                    )}
                  </>
                )}

                {followUp.user && (
                  <span className="inline-flex items-center gap-1 text-slate-400">
                    <UserCheck className="h-3 w-3" aria-hidden="true" />
                    <span>{followUp.user.name}</span>
                  </span>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Actions */}
        {isActionable && (
          <div className="grid shrink-0 grid-cols-3 gap-2 border-t border-slate-100 pt-3 sm:flex sm:items-center sm:border-t-0 sm:pt-0 lg:ps-2">
            <button
              type="button"
              disabled={isRowBusy}
              onClick={() => onReschedule(followUp)}
              title="Reschedule or edit reminder"
              className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 transition hover:border-brand-300 hover:bg-brand-50/40 hover:text-brand-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-300 disabled:opacity-50"
            >
              <CalendarClock className="h-4 w-4" aria-hidden="true" />
              <span>Reschedule</span>
            </button>

            <button
              type="button"
              disabled={isRowBusy}
              onClick={() => onStatusChange(followUp.id, "COMPLETED")}
              className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 text-xs font-semibold text-white shadow-2xs transition hover:bg-emerald-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300 disabled:opacity-50"
            >
              {isRowBusy ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              )}
              <span>Complete</span>
            </button>

            <button
              type="button"
              disabled={isRowBusy}
              onClick={() => onStatusChange(followUp.id, "CANCELLED")}
              title="Cancel follow-up"
              className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-600 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-200 disabled:opacity-50"
            >
              <XCircle className="h-4 w-4" aria-hidden="true" />
              <span>Cancel</span>
            </button>
          </div>
        )}
      </div>
    </article>
  );
}
