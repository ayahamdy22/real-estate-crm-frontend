import { useEffect, useState } from "react";
import {
  Plus,
  Search,
  Filter,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
} from "lucide-react";
import {
  useGetLeadsQuery,
  useUpdateLeadMutation,
  useDeleteLeadMutation,
  type Lead,
  type LeadStatus,
} from "../../store/slices/leadsApiSlice";
import { useGetLeadSourcesQuery } from "../../store/slices/leadSourcesApiSlice";
import { useGetDashboardOverviewQuery } from "../../store/slices/analyticsApiSlice";
import { useAppDispatch, useAppSelector } from "../../store/store";
import { showNotification } from "../../store/slices/uiSlice";
import { LEAD_STATUS_CONFIG, LEAD_STAGES_ORDER } from "../../constants";
import LeadsTable from "../../components/leads/LeadsTable";
import LeadFormModal from "../../components/leads/LeadFormModal";

const ALL_STAGES: ("ALL" | LeadStatus)[] = ["ALL", ...LEAD_STAGES_ORDER];

export default function LeadsPage() {
  const dispatch = useAppDispatch();
  const { user } = useAppSelector((state) => state.auth);
  const canDelete =
    user?.role === "OWNER" ||
    user?.role === "ADMIN" ||
    user?.role === "SALES_MANAGER";

  const [page, setPage] = useState(1);
  const [selectedStatus, setSelectedStatus] = useState<"ALL" | LeadStatus>(
    "ALL",
  );
  const [selectedSourceId, setSelectedSourceId] = useState<string>("");
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingLead, setEditingLead] = useState<Lead | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
      setPage(1);
    }, 350);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const {
    data: leadsRes,
    isLoading,
    isFetching,
  } = useGetLeadsQuery({
    page,
    limit: 10,
    ...(selectedStatus !== "ALL" && { status: selectedStatus }),
    ...(selectedSourceId && { sourceId: Number(selectedSourceId) }),
    ...(debouncedSearch && { name: debouncedSearch }),
  });

  const { data: overview } = useGetDashboardOverviewQuery();
  const { data: sourcesRes } = useGetLeadSourcesQuery();

  const [updateLead] = useUpdateLeadMutation();
  const [deleteLead] = useDeleteLeadMutation();

  const leads = leadsRes?.data || [];
  const totalPages = leadsRes?.totalPages || 1;
  const totalCount = leadsRes?.total || 0;
  const sources = Array.isArray(sourcesRes)
    ? sourcesRes
    : (sourcesRes as any)?.data || [];

  const handleQuickStatusChange = async (
    leadId: number,
    newStatus: LeadStatus,
  ) => {
    try {
      await updateLead({ id: leadId, status: newStatus }).unwrap();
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

  const handleDeleteLead = async (lead: Lead) => {
    if (!window.confirm(`Are you sure you want to delete "${lead.name}"?`)) {
      return;
    }
    try {
      await deleteLead(lead.id).unwrap();
      dispatch(
        showNotification({
          type: "success",
          message: "Lead removed successfully.",
        }),
      );
    } catch {
      dispatch(
        showNotification({
          type: "error",
          message: "Failed to delete lead.",
        }),
      );
    }
  };

  const handleResetFilters = () => {
    setSelectedStatus("ALL");
    setSelectedSourceId("");
    setSearchInput("");
    setDebouncedSearch("");
    setPage(1);
  };

  const getStageCount = (stage: "ALL" | LeadStatus) => {
    if (!overview) return null;
    if (stage === "ALL") return overview.kpis.totalLeads;
    return overview.leadsPipeline[stage] ?? 0;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Leads Pipeline
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Track prospects, update deal stages, and match them with available
            properties.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setEditingLead(null);
            setIsModalOpen(true);
          }}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-700"
        >
          <Plus className="h-4 w-4" />
          <span>Add New Lead</span>
        </button>
      </div>

      {/* Interactive Pipeline Stage Strip */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {ALL_STAGES.map((stage) => {
          const isActive = selectedStatus === stage;
          const count = getStageCount(stage);
          const label =
            stage === "ALL" ? "All Leads" : LEAD_STATUS_CONFIG[stage].label;
          const activeClass =
            stage === "ALL"
              ? "border-brand-600 bg-brand-50 text-brand-700"
              : LEAD_STATUS_CONFIG[stage].activeTab;

          return (
            <button
              key={stage}
              type="button"
              onClick={() => {
                setSelectedStatus(stage);
                setPage(1);
              }}
              className={`flex shrink-0 items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
                isActive
                  ? `${activeClass} shadow-2xs`
                  : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
              }`}
            >
              <span>{label}</span>
              {count !== null && (
                <span
                  className={`rounded-full px-2 py-0.5 text-[11px] ${
                    isActive
                      ? "bg-white/80 text-slate-900"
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

      {/* Search & Filter Toolbar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search by client name..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50/60 py-2 pr-4 pl-10 text-sm text-slate-900 placeholder-slate-400 transition focus:border-brand-600 focus:bg-white focus:ring-2 focus:ring-brand-600/20 focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-2.5">
          <div className="relative min-w-[170px]">
            <Filter className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <select
              aria-label="Filter by source"
              value={selectedSourceId}
              onChange={(e) => {
                setSelectedSourceId(e.target.value);
                setPage(1);
              }}
              className="w-full rounded-xl border border-slate-200 bg-white py-2 pr-3 pl-9 text-xs font-semibold text-slate-700 focus:border-brand-600 focus:outline-none"
            >
              <option value="">All Sources</option>
              {sources.map((src: any) => (
                <option key={src.id} value={src.id}>
                  {src.name}
                </option>
              ))}
            </select>
          </div>

          {(selectedStatus !== "ALL" ||
            selectedSourceId ||
            debouncedSearch) && (
            <button
              type="button"
              onClick={handleResetFilters}
              title="Reset all filters"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset</span>
            </button>
          )}
        </div>
      </div>

      {/* Table Content */}
      {isLoading ? (
        <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-6">
          {[1, 2, 3, 4, 5].map((n) => (
            <div
              key={n}
              className="h-14 animate-pulse rounded-xl bg-slate-100"
            />
          ))}
        </div>
      ) : (
        <div className={isFetching ? "opacity-70 transition-opacity" : ""}>
          <LeadsTable
            leads={leads}
            canDelete={canDelete}
            onQuickStatusChange={handleQuickStatusChange}
            onEdit={(lead) => {
              setEditingLead(lead);
              setIsModalOpen(true);
            }}
            onDelete={handleDeleteLead}
          />
        </div>
      )}

      {/* Pagination Footer */}
      {totalPages > 1 && (
        <div className="flex flex-col items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-3.5 text-xs text-slate-600 sm:flex-row">
          <p>
            Showing page{" "}
            <span className="font-bold text-slate-900">{page}</span> of{" "}
            <span className="font-bold text-slate-900">{totalPages}</span> (
            {totalCount} total leads)
          </p>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-1.5 font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" />
              <span>Previous</span>
            </button>
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-1.5 font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
            >
              <span>Next</span>
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* Create / Edit Modal */}
      <LeadFormModal
        key={isModalOpen ? (editingLead?.id ?? "create") : "closed"}
        isOpen={isModalOpen}
        editingLead={editingLead}
        onClose={() => setIsModalOpen(false)}
      />
    </div>
  );
}
