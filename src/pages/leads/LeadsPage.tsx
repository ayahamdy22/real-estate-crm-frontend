import { useEffect, useState } from "react";
import { Plus, Search, Filter, RotateCcw, X } from "lucide-react";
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
import LeadsStageStrip from "../../components/leads/LeadsStageStrip";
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
    }, 300);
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

  const hasSearchOrSourceFilter = Boolean(debouncedSearch || selectedSourceId);
  const hasFilters = Boolean(
    selectedStatus !== "ALL" || hasSearchOrSourceFilter,
  );

  const headerBadgeText = hasSearchOrSourceFilter
    ? `${totalCount} ${totalCount === 1 ? "match" : "matches"}`
    : `${overview?.kpis.totalLeads ?? totalCount} total`;

  return (
    <div className="mx-auto w-full max-w-7xl space-y-5 sm:space-y-6">
      {/* Header: title + Add (always on top, side by side) */}
      <header className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
              Leads pipeline
            </h1>
            <span
              className={`rounded-full px-2.5 py-0.5 text-xs font-semibold tabular-nums ${
                hasSearchOrSourceFilter
                  ? "bg-amber-50 text-amber-700 ring-1 ring-amber-200/80"
                  : "bg-brand-50 text-brand-700"
              }`}
            >
              {headerBadgeText}
            </span>
          </div>
          <p className="mt-1 max-w-2xl text-sm text-slate-500">
            Track prospects, update deal stages, and match them with available
            properties.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          aria-label="Add lead"
          className="inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-xl bg-brand-600 px-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-300 focus-visible:ring-offset-2 sm:px-4"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span className="sm:hidden">Add</span>
          <span className="hidden sm:inline">Add lead</span>
        </button>
      </header>

      {/* Toolbar: search + source side by side on every screen size */}
      <div className="flex items-center gap-2 sm:gap-3">
        <div className="relative min-w-0 flex-1">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search name or phone"
            aria-label="Search leads by name or phone"
            className="h-11 w-full rounded-xl border border-slate-200 bg-white pr-9 pl-10 text-sm text-slate-900 shadow-2xs placeholder-slate-400 focus:border-brand-600 focus:ring-2 focus:ring-brand-100 focus:outline-none [&::-webkit-search-cancel-button]:hidden"
          />
          {searchInput && (
            <button
              type="button"
              onClick={() => setSearchInput("")}
              aria-label="Clear search"
              className="absolute top-1/2 right-2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
        </div>

        <div className="relative w-[9.5rem] shrink-0 sm:w-52">
          <Filter
            className="pointer-events-none absolute top-1/2 left-3 hidden h-4 w-4 -translate-y-1/2 text-slate-400 sm:block"
            aria-hidden="true"
          />
          <select
            aria-label="Filter by source"
            value={selectedSourceId}
            onChange={(e) => {
              setSelectedSourceId(e.target.value);
              setPage(1);
            }}
            className="h-11 w-full truncate rounded-xl border border-slate-200 bg-white pr-2 pl-3 text-sm font-medium text-slate-700 shadow-2xs focus:border-brand-600 focus:ring-2 focus:ring-brand-100 focus:outline-none sm:pl-9"
          >
            <option value="">All sources</option>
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
            aria-label="Reset all filters"
            title="Reset filters"
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 shadow-2xs transition hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-300"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
      </div>

      {/* Stage filter */}
      <LeadsStageStrip
        stages={ALL_STAGES}
        selectedStatus={selectedStatus}
        getStageCount={getStageCount}
        onSelectStatus={(stage) => {
          setSelectedStatus(stage);
          setPage(1);
        }}
      />

      {/* Table / cards */}
      {isLoading ? (
        <div
          aria-busy="true"
          className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 sm:p-6"
        >
          {[1, 2, 3, 4, 5].map((n) => (
            <div
              key={n}
              className="h-16 animate-pulse rounded-xl bg-slate-100"
            />
          ))}
        </div>
      ) : (
        <div
          aria-live="polite"
          className={isFetching ? "opacity-60 transition-opacity" : ""}
        >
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

      <PaginationBar
        page={page}
        totalPages={totalPages}
        totalCount={totalCount}
        itemLabel="leads"
        onPageChange={setPage}
      />

      <LeadFormModal
        key={isModalOpen ? (editingLead?.id ?? "create") : "closed"}
        isOpen={isModalOpen}
        editingLead={editingLead}
        onClose={() => setIsModalOpen(false)}
      />
    </div>
  );
}
