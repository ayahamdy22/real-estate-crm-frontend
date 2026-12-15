import { useState, type FormEvent } from "react";
import { Send, Loader2 } from "lucide-react";
import { type LeadInteraction } from "../../../store/slices/leadsApiSlice";
import { useCreateInteractionMutation } from "../../../store/slices/interactionsApiSlice";
import {
  INTERACTION_TYPES_CONFIG,
  INTERACTION_TYPES_LIST,
  VALIDATION_LIMITS,
  getInteractionConfig,
  type InteractionType,
} from "../../../common/constants";
import { useAppDispatch } from "../../../store/store";
import { showNotification } from "../../../store/slices/uiSlice";
import { formatDateTime } from "../../../common/utils/formatters";

interface LeadInteractionsTabProps {
  leadId: number;
  interactions: LeadInteraction[];
}

export default function LeadInteractionsTab({
  leadId,
  interactions,
}: LeadInteractionsTabProps) {
  const dispatch = useAppDispatch();
  const [createInteraction, { isLoading }] = useCreateInteractionMutation();

  const [type, setType] = useState<InteractionType>("CALL");
  const [content, setContent] = useState("");

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = content.trim();
    if (!trimmed) return;

    try {
      await createInteraction({
        leadId,
        type: type === "SITE_VISIT" ? "MEETING" : type,
        content: trimmed,
      }).unwrap();
      setContent("");
      dispatch(
        showNotification({
          type: "success",
          message: "Activity logged successfully.",
        }),
      );
    } catch {
      dispatch(
        showNotification({
          type: "error",
          message: "Failed to log interaction.",
        }),
      );
    }
  };

  return (
    <div className="space-y-6">
      {/* Quick Log Form */}
      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs space-y-4"
      >
        <div className="flex flex-wrap items-center gap-2">
          {INTERACTION_TYPES_LIST.filter((t) => t !== "SITE_VISIT").map(
            (itemType) => {
              const cfg = INTERACTION_TYPES_CONFIG[itemType];
              const Icon = cfg.Icon;
              const active = type === itemType;
              return (
                <button
                  key={itemType}
                  type="button"
                  onClick={() => setType(itemType)}
                  className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                    active
                      ? "border-brand-600 bg-brand-600 text-white shadow-2xs"
                      : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{cfg.label}</span>
                </button>
              );
            },
          )}
        </div>

        <div className="flex flex-col gap-3 sm:flex-row">
          <textarea
            rows={2}
            required
            maxLength={VALIDATION_LIMITS.NOTES_MAX}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder={`Log details of your ${INTERACTION_TYPES_CONFIG[type].label.toLowerCase()} with this client...`}
            className="flex-1 rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-brand-600 focus:ring-2 focus:ring-brand-600/20 focus:outline-none"
          />
          <button
            type="submit"
            disabled={isLoading || !content.trim()}
            className="inline-flex items-center justify-center gap-2 self-end rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-brand-700 disabled:opacity-50"
          >
            {isLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Send className="h-4 w-4" />
            )}
            <span>Log Activity</span>
          </button>
        </div>
      </form>

      {/* Timeline List */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs">
        <h3 className="mb-4 text-sm font-bold text-slate-900">
          Activity Timeline ({interactions.length})
        </h3>

        {interactions.length === 0 ? (
          <p className="py-8 text-center text-xs text-slate-400">
            No calls, messages, or notes logged for this lead yet.
          </p>
        ) : (
          <div className="space-y-4">
            {interactions.map((item) => {
              const { Icon, badgeStyle, label } = getInteractionConfig(
                item.type,
              );
              return (
                <div
                  key={item.id}
                  className="flex items-start gap-3.5 rounded-xl border border-slate-100 bg-slate-50/50 p-4"
                >
                  <div
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${badgeStyle}`}
                  >
                    <Icon className="h-4 w-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-bold uppercase tracking-wide text-slate-700">
                        {label}
                      </span>
                      <span className="text-[11px] text-slate-400">
                        {formatDateTime(item.createdAt)}
                      </span>
                    </div>
                    <p className="mt-1.5 whitespace-pre-line text-sm text-slate-700">
                      {item.content}
                    </p>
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
