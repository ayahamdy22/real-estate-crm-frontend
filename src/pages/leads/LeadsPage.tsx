import { useEffect, useState } from "react";
import { Plus, Search, Filter, RotateCcw } from "lucide-react";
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
import { LEAD_STATUS_CONFIG, LEAD_STAGES_ORDER } from "../../common/constants";
import LeadsTable from "../../components/leads/LeadsTable";
import LeadFormModal from "../../components/leads/LeadFormModal";
import PaginationBar from "../../common/ui/PaginationBar";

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
    }, 150);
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
    ...(debouncedSearch && { search: debouncedSearch }),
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

  const openCreateModal = () => {
    setEditingLead(null);
    setIsModalOpen(true);
  };

  const hasFilters = Boolean(
    selectedStatus !== "ALL" || selectedSourceId || debouncedSearch,
  );

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2">
          <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
            Leads Pipeline
          </h1>
          <span className="rounded-full bg-brand-50 px-2 py-0.5 text-[11px] font-bold text-brand-700">
            {totalCount}
          </span>
        </div>
        <p className="mt-0.5 text-xs text-slate-500 sm:text-sm">
          Track prospects, update deal stages, and match them with available
          properties.
        </p>
      </div>

      {/* Row 1: Search + All Sources + Add */}
      <div className="flex items-center gap-1.5 rounded-2xl border border-slate-200 bg-white p-2 shadow-2xs sm:gap-2.5 sm:p-3">
        <div className="relative min-w-0 flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search..."
            className="h-9 w-full min-w-0 rounded-xl border border-slate-200 bg-slate-50/70 pr-2.5 pl-8 text-xs text-slate-900 placeholder-slate-400 transition focus:border-brand-600 focus:bg-white focus:outline-none"
          />
        </div>

        <div className="relative w-28 shrink-0 sm:w-40">
          <Filter className="pointer-events-none absolute top-1/2 left-2.5 hidden h-3.5 w-3.5 -translate-y-1/2 text-slate-400 sm:block" />
          <select
            aria-label="Filter by source"
            value={selectedSourceId}
            onChange={(e) => {
              setSelectedSourceId(e.target.value);
              setPage(1);
            }}
            className="h-9 w-full rounded-xl border border-slate-200 bg-white px-2 text-xs font-semibold text-slate-700 focus:border-brand-600 focus:outline-none sm:pr-3 sm:pl-8"
          >
            <option value="">All Sources</option>
            {sources.map((src: any) => (
              <option key={src.id} value={src.id}>
                {src.name}
              </option>
            ))}
          </select>
        </div>

        {hasFilters && (
          <button
            type="button"
            onClick={handleResetFilters}
            title="Reset all filters"
            className="inline-flex h-9 shrink-0 items-center justify-center rounded-xl border border-slate-200 px-2 text-slate-600 hover:bg-slate-50"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        )}

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex h-9 shrink-0 items-center gap-1 rounded-xl bg-brand-600 px-2.5 text-xs font-semibold text-white shadow-xs transition hover:bg-brand-700 sm:px-3.5"
        >
          <Plus className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Add Lead</span>
          <span className="sm:hidden">Add</span>
        </button>
      </div>

      {/* Row 2: Stage Pills (Stacked on mobile, inline on lg+) */}
      <div className="flex gap-1.5 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden lg:flex-wrap lg:overflow-visible">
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
              className={`flex shrink-0 flex-col items-center justify-center rounded-xl border px-2.5 py-1.5 text-center transition lg:h-9 lg:flex-row lg:gap-2 lg:px-3 lg:py-0 ${
                isActive
                  ? `${activeClass} shadow-2xs`
                  : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
              }`}
            >
              <span className="text-[11px] leading-tight font-semibold whitespace-nowrap lg:text-xs">
                {label}
              </span>
              {count !== null && (
                <span
                  className={`mt-0.5 rounded-full px-1.5 text-[10px] leading-tight font-bold tabular-nums lg:mt-0 lg:text-[11px] ${
                    isActive
                      ? "bg-white/85 text-slate-900"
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

      {/* Table / Cards Content */}
      {isLoading ? (
        <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 sm:p-6">
          {[1, 2, 3, 4, 5].map((n) => (
            <div
              key={n}
              className="h-16 animate-pulse rounded-xl bg-slate-100"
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
      <PaginationBar
        page={page}
        totalPages={totalPages}
        totalCount={totalCount}
        itemLabel="leads"
        onPageChange={setPage}
      />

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
