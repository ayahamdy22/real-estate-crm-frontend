import { useMemo, useState, type FormEvent } from "react";
import { Share2, Pencil, Trash2, Users, X, Loader2 } from "lucide-react";
import {
  useGetLeadSourcesQuery,
  useCreateLeadSourceMutation,
  useUpdateLeadSourceMutation,
  useDeleteLeadSourceMutation,
  type LeadSource,
} from "../../store/slices/leadSourcesApiSlice";
import { useAppDispatch } from "../../store/store";
import { showNotification } from "../../store/slices/uiSlice";
import PaginationBar from "../../common/ui/PaginationBar";
import ConfirmDialog from "../../common/ui/ConfirmDialog";
import CatalogHeaderToolbar, {
  type ActiveStatusFilter,
} from "./CatalogHeaderToolbar";

export default function LeadSourcesTab() {
  const dispatch = useAppDispatch();

  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState("");
  const [statusFilter, setStatusFilter] = useState<ActiveStatusFilter>("ALL");

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSource, setEditingSource] = useState<LeadSource | null>(null);
  const [form, setForm] = useState({ name: "", isActive: true });
  const [formError, setFormError] = useState("");
  const [sourceToDelete, setSourceToDelete] = useState<LeadSource | null>(null);

  const isSearching = searchInput.trim().length > 0;

  const {
    data: sourcesRes,
    isLoading,
    isFetching,
  } = useGetLeadSourcesQuery({
    page: isSearching ? 1 : page,
    limit: isSearching ? 100 : 9,
    ...(statusFilter !== "ALL" && { isActive: statusFilter === "ACTIVE" }),
  });

  const [createLeadSource, { isLoading: isCreating }] =
    useCreateLeadSourceMutation();
  const [updateLeadSource, { isLoading: isUpdating }] =
    useUpdateLeadSourceMutation();
  const [deleteLeadSource, { isLoading: isDeleting }] =
    useDeleteLeadSourceMutation();
  const isSubmitting = isCreating || isUpdating;

  const sources = useMemo(() => {
    const list = sourcesRes?.data || [];
    const q = searchInput.trim().toLowerCase();
    if (!q) return list;
    return list.filter((s) => s.name.toLowerCase().includes(q));
  }, [sourcesRes?.data, searchInput]);

  const totalCount = isSearching ? sources.length : sourcesRes?.total || 0;
  const totalPages = isSearching ? 1 : sourcesRes?.totalPages || 1;

  const openCreateModal = () => {
    setEditingSource(null);
    setForm({ name: "", isActive: true });
    setFormError("");
    setIsModalOpen(true);
  };

  const openEditModal = (source: LeadSource) => {
    setEditingSource(source);
    setForm({ name: source.name, isActive: source.isActive });
    setFormError("");
    setIsModalOpen(true);
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setFormError("");

    if (!form.name.trim()) {
      setFormError("Lead source name is required.");
      return;
    }

    try {
      if (editingSource) {
        await updateLeadSource({
          id: editingSource.id,
          name: form.name.trim(),
          isActive: form.isActive,
        }).unwrap();
        dispatch(
          showNotification({
            type: "success",
            message: "Lead source updated successfully.",
          }),
        );
      } else {
        await createLeadSource({
          name: form.name.trim(),
          isActive: form.isActive,
        }).unwrap();
        dispatch(
          showNotification({
            type: "success",
            message: "New lead source added successfully.",
          }),
        );
      }
      setIsModalOpen(false);
    } catch (err: unknown) {
      const msg =
        (err as { data?: { message?: string | string[] } })?.data?.message ||
        "Failed to save lead source.";
      setFormError(Array.isArray(msg) ? msg[0] : msg);
    }
  };

  const handleToggleActive = async (source: LeadSource) => {
    try {
      await updateLeadSource({
        id: source.id,
        isActive: !source.isActive,
      }).unwrap();
      dispatch(
        showNotification({
          type: "success",
          message: `"${source.name}" is now ${!source.isActive ? "Active" : "Inactive"}.`,
        }),
      );
    } catch {
      dispatch(
        showNotification({
          type: "error",
          message: "Failed to update lead source status.",
        }),
      );
    }
  };

  const handleConfirmDelete = async () => {
    if (!sourceToDelete) return;
    const target = sourceToDelete;

    try {
      await deleteLeadSource(target.id).unwrap();
      setSourceToDelete(null);
      dispatch(
        showNotification({
          type: "success",
          message: "Lead source deleted successfully.",
        }),
      );
    } catch (err: unknown) {
      setSourceToDelete(null);
      const msg =
        (err as { data?: { message?: string } })?.data?.message ||
        "Cannot delete this source if it is linked to existing leads. You can deactivate it instead.";
      dispatch(showNotification({ type: "error", message: msg }));
    }
  };

  return (
    <div className="space-y-5">
      <CatalogHeaderToolbar
        title="Lead Acquisition Sources"
        subtitle="Track where your prospects come from (e.g., Facebook Ads, Property Finder, Referral)."
        totalCount={totalCount}
        search={searchInput}
        onSearchChange={(val) => {
          setSearchInput(val);
          setPage(1);
        }}
        statusFilter={statusFilter}
        onStatusFilterChange={(val) => {
          setStatusFilter(val);
          setPage(1);
        }}
        addButtonLabel="Add Source"
        onAddClick={openCreateModal}
        searchPlaceholder="Search lead source..."
      />

      {isLoading ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div
              key={n}
              className="h-32 animate-pulse rounded-2xl border border-slate-200 bg-white"
            />
          ))}
        </div>
      ) : sources.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white py-14 text-center">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-50 text-brand-600">
            <Share2 className="h-5 w-5" />
          </div>
          <h3 className="mt-3 text-sm font-bold text-slate-900">
            No lead sources found
          </h3>
          <p className="mt-1 max-w-xs text-xs text-slate-500">
            Add marketing channels and referral sources to measure lead ROI.
          </p>
        </div>
      ) : (
        <div
          className={`grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3 ${
            isFetching ? "opacity-70 transition-opacity" : ""
          }`}
        >
          {sources.map((source) => (
            <div
              key={source.id}
              className={`flex flex-col justify-between rounded-2xl border bg-white p-4 shadow-2xs transition ${
                source.isActive
                  ? "border-slate-200 hover:border-brand-300"
                  : "border-slate-200/70 bg-slate-50/60 opacity-80"
              }`}
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                  <div
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                      source.isActive
                        ? "bg-brand-50 text-brand-600"
                        : "bg-slate-200/70 text-slate-500"
                    }`}
                  >
                    <Share2 className="h-4 w-4" />
                  </div>
                  <h3 className="truncate text-sm font-bold text-slate-900">
                    {source.name}
                  </h3>
                </div>

                <button
                  type="button"
                  onClick={() => handleToggleActive(source)}
                  title={
                    source.isActive
                      ? "Click to deactivate"
                      : "Click to activate"
                  }
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold transition ${
                    source.isActive
                      ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200 hover:bg-emerald-100"
                      : "bg-slate-100 text-slate-500 ring-1 ring-slate-200 hover:bg-slate-200"
                  }`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      source.isActive ? "bg-emerald-500" : "bg-slate-400"
                    }`}
                  />
                  <span>{source.isActive ? "Active" : "Inactive"}</span>
                </button>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-500">
                  <Users className="h-3.5 w-3.5 text-slate-400" />
                  <span>{source._count?.leads ?? 0} total leads</span>
                </span>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => openEditModal(source)}
                    title="Edit source"
                    className="rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setSourceToDelete(source)}
                    title="Delete source"
                    className="rounded-lg p-1.5 text-slate-500 transition hover:bg-rose-50 hover:text-rose-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <PaginationBar
        page={page}
        totalPages={totalPages}
        totalCount={totalCount}
        itemLabel="sources"
        onPageChange={setPage}
      />

      <ConfirmDialog
        isOpen={Boolean(sourceToDelete)}
        title="Delete lead source"
        description={
          sourceToDelete
            ? `Are you sure you want to delete "${sourceToDelete.name}"?`
            : ""
        }
        confirmLabel="Delete"
        isLoading={isDeleting}
        onCancel={() => setSourceToDelete(null)}
        onConfirm={handleConfirmDelete}
      />

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs"
            onClick={() => setIsModalOpen(false)}
          />
          <div className="animate-fade-in relative z-10 w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-900">
                {editingSource ? "Edit Lead Source" : "Add Lead Source"}
              </h3>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="mt-4 space-y-4">
              {formError && (
                <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-700">
                  {formError}
                </div>
              )}

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Source Name *
                </label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g. Facebook Ads, Property Finder, Cold Call"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-brand-600 focus:outline-none"
                />
              </div>

              <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5">
                <input
                  type="checkbox"
                  checked={form.isActive}
                  onChange={(e) =>
                    setForm({ ...form, isActive: e.target.checked })
                  }
                  className="h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
                />
                <span className="text-xs font-semibold text-slate-700">
                  Active (available when creating or editing leads)
                </span>
              </label>

              <div className="flex items-center justify-end gap-2 border-t border-slate-100 pt-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-4 py-2 text-xs font-semibold text-white hover:bg-brand-700 disabled:opacity-60"
                >
                  {isSubmitting && (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  )}
                  <span>
                    {editingSource ? "Save Changes" : "Create Source"}
                  </span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
