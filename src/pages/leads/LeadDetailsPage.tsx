import { useState } from "react";
import { useParams, Link } from "react-router-dom";
import {
  MessageSquareText,
  CalendarClock,
  Sparkles,
  Building2,
  AlertTriangle,
} from "lucide-react";
import {
  useGetLeadByIdQuery,
  useUpdateLeadMutation,
  type LeadStatus,
} from "../../store/slices/leadsApiSlice";
import { useAppDispatch } from "../../store/store";
import { showNotification } from "../../store/slices/uiSlice";
import { LEAD_STATUS_CONFIG } from "../../common/constants";
import LeadProfileHeader from "../../components/leads/details/LeadProfileHeader";
import LeadInteractionsTab from "../../components/leads/details/LeadInteractionsTab";
import LeadPropertyInteractions from "../../components/leads/details/LeadPropertyInteractions";
import LeadFollowUpsTab from "../../components/leads/details/LeadFollowUpsTab";
import LeadSmartMatchesTab from "../../components/leads/details/LeadSmartMatchesTab";
import LeadFormModal from "../../components/leads/LeadFormModal";

type ActiveTab =
  | "INTERACTIONS"
  | "PROPERTY_INTERACTIONS"
  | "FOLLOW_UPS"
  | "MATCHES";

export default function LeadDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const leadId = Number(id);
  const dispatch = useAppDispatch();

  const {
    data: lead,
    isLoading,
    isError,
  } = useGetLeadByIdQuery(leadId, {
    skip: !leadId || Number.isNaN(leadId),
  });

  const [updateLead] = useUpdateLeadMutation();
  const [activeTab, setActiveTab] = useState<ActiveTab>("INTERACTIONS");
  const [isEditOpen, setIsEditOpen] = useState(false);

  const handleStatusChange = async (newStatus: LeadStatus) => {
    if (!lead) return;
    try {
      await updateLead({ id: lead.id, status: newStatus }).unwrap();
      dispatch(
        showNotification({
          type: "success",
          message: `Stage updated to ${LEAD_STATUS_CONFIG[newStatus].label}`,
        }),
      );
    } catch {
      dispatch(
        showNotification({
          type: "error",
          message: "Failed to update lead stage.",
        }),
      );
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="h-44 animate-pulse rounded-2xl border border-slate-200 bg-white" />
        <div className="h-80 animate-pulse rounded-2xl border border-slate-200 bg-white" />
      </div>
    );
  }

  if (isError || !lead) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-rose-200 bg-rose-50/60 p-12 text-center">
        <AlertTriangle className="h-10 w-10 text-rose-600" />
        <h2 className="mt-3 text-base font-bold text-slate-900">
          Lead not found or access denied
        </h2>
        <Link
          to="/leads"
          className="mt-4 rounded-xl bg-brand-600 px-4 py-2 text-xs font-semibold text-white hover:bg-brand-700"
        >
          Back to Leads
        </Link>
      </div>
    );
  }

  const tabs: {
    key: ActiveTab;
    label: string;
    count?: number;
    Icon: typeof MessageSquareText;
  }[] = [
    {
      key: "INTERACTIONS",
      label: "Interactions",
      count: lead.interactions?.length || 0,
      Icon: MessageSquareText,
    },
    {
      key: "PROPERTY_INTERACTIONS",
      label: "Property Activity",
      Icon: Building2,
    },
    {
      key: "FOLLOW_UPS",
      label: "Follow-ups",
      count: lead.followUps?.length || 0,
      Icon: CalendarClock,
    },
    {
      key: "MATCHES",
      label: "Smart Property Matches",
      Icon: Sparkles,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Top Profile Summary Card */}
      <LeadProfileHeader
        lead={lead}
        onStatusChange={handleStatusChange}
        onEdit={() => setIsEditOpen(true)}
      />

      {/* Navigation Tabs */}
      <div className="flex gap-2 overflow-x-auto border-b border-slate-200 pb-px">
        {tabs.map(({ key, label, count, Icon }) => {
          const isActive = activeTab === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => setActiveTab(key)}
              className={`inline-flex shrink-0 items-center gap-2 border-b-2 px-4 py-3 text-xs font-bold transition ${
                isActive
                  ? "border-brand-600 text-brand-600"
                  : "border-transparent text-slate-500 hover:text-slate-800"
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{label}</span>
              {count !== undefined && (
                <span
                  className={`rounded-full px-2 py-0.5 text-[11px] ${
                    isActive
                      ? "bg-brand-50 text-brand-700"
                      : "bg-slate-100 text-slate-600"
                  }`}
                >
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Active Tab View */}
      {activeTab === "INTERACTIONS" && (
        <LeadInteractionsTab
          leadId={lead.id}
          interactions={lead.interactions || []}
        />
      )}

      {activeTab === "PROPERTY_INTERACTIONS" && (
        <LeadPropertyInteractions leadId={lead.id} />
      )}

      {activeTab === "FOLLOW_UPS" && (
        <LeadFollowUpsTab leadId={lead.id} followUps={lead.followUps || []} />
      )}

      {activeTab === "MATCHES" && <LeadSmartMatchesTab leadId={lead.id} />}

      {/* Edit Lead Modal */}
      <LeadFormModal
        key={isEditOpen ? lead.id : "closed"}
        isOpen={isEditOpen}
        editingLead={lead}
        onClose={() => setIsEditOpen(false)}
      />
    </div>
  );
}
