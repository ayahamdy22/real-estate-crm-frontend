import { useMemo, useState, type FormEvent } from "react";
import {
  MapPin,
  Pencil,
  Trash2,
  Building2,
  Users,
  X,
  Loader2,
} from "lucide-react";
import {
  useGetAreasQuery,
  useCreateAreaMutation,
  useUpdateAreaMutation,
  useDeleteAreaMutation,
  type Area,
} from "../../store/slices/areasApiSlice";
import { useAppDispatch } from "../../store/store";
import { showNotification } from "../../store/slices/uiSlice";
import PaginationBar from "../../common/ui/PaginationBar";
import ConfirmDialog from "../../common/ui/ConfirmDialog";
import CatalogHeaderToolbar, {
  type ActiveStatusFilter,
} from "./CatalogHeaderToolbar";

export default function AreasTab() {
  const dispatch = useAppDispatch();

  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState("");
  const [statusFilter, setStatusFilter] = useState<ActiveStatusFilter>("ALL");

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingArea, setEditingArea] = useState<Area | null>(null);
  const [form, setForm] = useState({
    name: "",
    city: "",
    country: "Egypt",
    isActive: true,
  });
  const [formError, setFormError] = useState("");
  const [areaToDelete, setAreaToDelete] = useState<Area | null>(null);

  const isSearching = searchInput.trim().length > 0;

  const {
    data: areasRes,
    isLoading,
    isFetching,
  } = useGetAreasQuery({
    page: isSearching ? 1 : page,
    limit: isSearching ? 100 : 9,
    ...(statusFilter !== "ALL" && { isActive: statusFilter === "ACTIVE" }),
  });

  const [createArea, { isLoading: isCreating }] = useCreateAreaMutation();
  const [updateArea, { isLoading: isUpdating }] = useUpdateAreaMutation();
  const [deleteArea, { isLoading: isDeleting }] = useDeleteAreaMutation();
  const isSubmitting = isCreating || isUpdating;

  const areas = useMemo(() => {
    const list = areasRes?.data || [];
    const q = searchInput.trim().toLowerCase();
    if (!q) return list;
    return list.filter(
      (a) =>
        a.name.toLowerCase().includes(q) ||
        (a.city && a.city.toLowerCase().includes(q)),
    );
  }, [areasRes?.data, searchInput]);

  const totalCount = isSearching ? areas.length : areasRes?.total || 0;
  const totalPages = isSearching ? 1 : areasRes?.totalPages || 1;

  const openCreateModal = () => {
    setEditingArea(null);
    setForm({ name: "", city: "", country: "Egypt", isActive: true });
    setFormError("");
    setIsModalOpen(true);
  };

  const openEditModal = (area: Area) => {
    setEditingArea(area);
    setForm({
      name: area.name,
      city: area.city || "",
      country: area.country || "Egypt",
      isActive: area.isActive,
    });
    setFormError("");
    setIsModalOpen(true);
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setFormError("");

    if (!form.name.trim()) {
      setFormError("Area name is required.");
      return;
    }

    const payload = {
      name: form.name.trim(),
      ...(form.city.trim() ? { city: form.city.trim() } : { city: undefined }),
      ...(form.country.trim()
        ? { country: form.country.trim() }
        : { country: undefined }),
      isActive: form.isActive,
    };

    try {
      if (editingArea) {
        await updateArea({ id: editingArea.id, ...payload }).unwrap();
        dispatch(
          showNotification({
            type: "success",
            message: "Area updated successfully.",
          }),
        );
      } else {
        await createArea(payload).unwrap();
        dispatch(
          showNotification({
            type: "success",
            message: "New area added successfully.",
          }),
        );
      }
      setIsModalOpen(false);
    } catch (err: unknown) {
      const msg =
        (err as { data?: { message?: string | string[] } })?.data?.message ||
        "Failed to save area.";
      setFormError(Array.isArray(msg) ? msg[0] : msg);
    }
  };

  const handleToggleActive = async (area: Area) => {
    try {
      await updateArea({ id: area.id, isActive: !area.isActive }).unwrap();
      dispatch(
        showNotification({
          type: "success",
          message: `"${area.name}" is now ${!area.isActive ? "Active" : "Inactive"}.`,
        }),
      );
    } catch {
      dispatch(
        showNotification({
          type: "error",
          message: "Failed to update area status.",
        }),
      );
    }
  };

  const handleConfirmDelete = async () => {
    if (!areaToDelete) return;
    const target = areaToDelete;

    try {
      const res = await deleteArea(target.id).unwrap();
      setAreaToDelete(null);
      dispatch(
        showNotification({
          type: "success",
          message: res.message || "Area removed successfully.",
        }),
      );
    } catch {
      setAreaToDelete(null);
      dispatch(
        showNotification({
          type: "error",
          message: "Failed to delete area.",
        }),
      );
    }
  };

  const linkedPropsCount = areaToDelete?._count?.propertyLocations || 0;

  return (
    <div className="space-y-5">
      <CatalogHeaderToolbar
        title="Locations & Areas"
        subtitle="Manage supported neighborhoods and cities for properties and client preferences."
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
        addButtonLabel="Add Area"
        onAddClick={openCreateModal}
        searchPlaceholder="Search area or city..."
      />

      {isLoading ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div
              key={n}
              className="h-36 animate-pulse rounded-2xl border border-slate-200 bg-white"
            />
          ))}
        </div>
      ) : areas.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white py-14 text-center">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-50 text-brand-600">
            <MapPin className="h-5 w-5" />
          </div>
          <h3 className="mt-3 text-sm font-bold text-slate-900">
            No areas found
          </h3>
          <p className="mt-1 max-w-xs text-xs text-slate-500">
            Add locations like Fifth Settlement, Sheikh Zayed, or New Capital to
            organize listings.
          </p>
        </div>
      ) : (
        <div
          className={`grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3 ${
            isFetching ? "opacity-70 transition-opacity" : ""
          }`}
        >
          {areas.map((area) => (
            <div
              key={area.id}
              className={`flex flex-col justify-between rounded-2xl border bg-white p-4 shadow-2xs transition ${
                area.isActive
                  ? "border-slate-200 hover:border-brand-300"
                  : "border-slate-200/70 bg-slate-50/60 opacity-80"
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-start gap-3">
                  <div
                    className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                      area.isActive
                        ? "bg-brand-50 text-brand-600"
                        : "bg-slate-200/70 text-slate-500"
                    }`}
                  >
                    <MapPin className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="truncate text-sm font-bold text-slate-900">
                      {area.name}
                    </h3>
                    <p className="truncate text-xs text-slate-500">
                      {[area.city, area.country].filter(Boolean).join(", ") ||
                        "City not specified"}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleToggleActive(area)}
                  title={
                    area.isActive ? "Click to deactivate" : "Click to activate"
                  }
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold transition ${
                    area.isActive
                      ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200 hover:bg-emerald-100"
                      : "bg-slate-100 text-slate-500 ring-1 ring-slate-200 hover:bg-slate-200"
                  }`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      area.isActive ? "bg-emerald-500" : "bg-slate-400"
                    }`}
                  />
                  <span>{area.isActive ? "Active" : "Inactive"}</span>
                </button>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                <div className="flex items-center gap-3 text-[11px] font-medium text-slate-500">
                  <span className="inline-flex items-center gap-1">
                    <Building2 className="h-3.5 w-3.5 text-slate-400" />
                    <span>{area._count?.propertyLocations ?? 0} units</span>
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Users className="h-3.5 w-3.5 text-slate-400" />
                    <span>{area._count?.leadPreferences ?? 0} leads</span>
                  </span>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => openEditModal(area)}
                    title="Edit area"
                    className="rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setAreaToDelete(area)}
                    title="Delete area"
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
        itemLabel="areas"
        onPageChange={setPage}
      />

      <ConfirmDialog
        isOpen={Boolean(areaToDelete)}
        title={linkedPropsCount > 0 ? "Deactivate area" : "Delete area"}
        description={
          areaToDelete
            ? linkedPropsCount > 0
              ? `"${areaToDelete.name}" has ${linkedPropsCount} linked properties, so it will be deactivated instead of permanently deleted. Continue?`
              : `Are you sure you want to delete "${areaToDelete.name}"?`
            : ""
        }
        confirmLabel={linkedPropsCount > 0 ? "Deactivate" : "Delete"}
        isLoading={isDeleting}
        onCancel={() => setAreaToDelete(null)}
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
                {editingArea ? "Edit Area" : "Add New Area"}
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
                  Area Name *
                </label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g. Fifth Settlement"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-brand-600 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    City
                  </label>
                  <input
                    type="text"
                    value={form.city}
                    onChange={(e) => setForm({ ...form, city: e.target.value })}
                    placeholder="e.g. New Cairo"
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-brand-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Country
                  </label>
                  <input
                    type="text"
                    value={form.country}
                    onChange={(e) =>
                      setForm({ ...form, country: e.target.value })
                    }
                    placeholder="e.g. Egypt"
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-brand-600 focus:outline-none"
                  />
                </div>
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
                  Active (visible when adding leads or properties)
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
                  <span>{editingArea ? "Save Changes" : "Create Area"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
