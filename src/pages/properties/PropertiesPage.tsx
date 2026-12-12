import { useEffect, useState } from "react";
import { Plus, Building2, ChevronLeft, ChevronRight } from "lucide-react";
import {
  useGetPropertiesQuery,
  useDeletePropertyMutation,
  type Property,
  type PropertyType,
  type PropertyStatus,
} from "../../store/slices/propertiesApiSlice";
import { useGetAreasQuery } from "../../store/slices/areasApiSlice";
import { useAppDispatch, useAppSelector } from "../../store/store";
import { showNotification } from "../../store/slices/uiSlice";
import { extractArray } from "../../utils";
import PropertyCard from "../../components/properties/PropertyCard";
import PropertyFiltersBar from "../../components/properties/PropertyFiltersBar";
import { PropertyFormModal } from "../../components/properties/form";
import PropertyDetailsModal from "../../components/properties/details/PropertyDetailsModal";

export default function PropertiesPage() {
  const dispatch = useAppDispatch();
  const { user } = useAppSelector((state) => state.auth);
  const canManage =
    user?.role === "OWNER" ||
    user?.role === "ADMIN" ||
    user?.role === "SALES_MANAGER";

  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [propertyType, setPropertyType] = useState<PropertyType | "">("");
  const [status, setStatus] = useState<PropertyStatus | "">("");
  const [areaId, setAreaId] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProperty, setEditingProperty] = useState<Property | null>(null);

  const [viewingProperty, setViewingProperty] = useState<Property | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
      setPage(1);
    }, 350);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const {
    data: propertiesRes,
    isLoading,
    isFetching,
  } = useGetPropertiesQuery({
    page,
    limit: 9,
    ...(debouncedSearch && { search: debouncedSearch }),
    ...(propertyType && { propertyType }),
    ...(status && { status }),
    ...(areaId && { areaId: Number(areaId) }),
    ...(minPrice && { minPrice: Number(minPrice) }),
    ...(maxPrice && { maxPrice: Number(maxPrice) }),
  });

  const { data: areasRes } = useGetAreasQuery();
  const [deleteProperty] = useDeletePropertyMutation();

  const properties = propertiesRes?.data || [];
  const totalPages = propertiesRes?.totalPages || 1;
  const totalCount = propertiesRes?.total || 0;
  const areas = extractArray<{ id: number; name: string }>(areasRes);

  const hasActiveFilters = Boolean(
    debouncedSearch || propertyType || status || areaId || minPrice || maxPrice,
  );

  const handleResetFilters = () => {
    setSearchInput("");
    setDebouncedSearch("");
    setPropertyType("");
    setStatus("");
    setAreaId("");
    setMinPrice("");
    setMaxPrice("");
    setPage(1);
  };

  const handleDelete = async (property: Property) => {
    if (
      !window.confirm(`Are you sure you want to delete "${property.title}"?`)
    ) {
      return;
    }
    try {
      await deleteProperty(property.id).unwrap();
      dispatch(
        showNotification({
          type: "success",
          message: "Property removed from inventory.",
        }),
      );
    } catch {
      dispatch(
        showNotification({
          type: "error",
          message: "Failed to delete property.",
        }),
      );
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              Properties Inventory
            </h1>
            <span className="rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-bold text-brand-700">
              {totalCount} Units
            </span>
          </div>
          <p className="mt-1 text-sm text-slate-500">
            Browse available units, filter by specifications, and match them
            with clients.
          </p>
        </div>

        {canManage && (
          <button
            type="button"
            onClick={() => {
              setEditingProperty(null);
              setIsModalOpen(true);
            }}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-700"
          >
            <Plus className="h-4 w-4" />
            <span>Add Property</span>
          </button>
        )}
      </div>

      {/* Filters Toolbar */}
      <PropertyFiltersBar
        search={searchInput}
        onSearchChange={setSearchInput}
        propertyType={propertyType}
        onPropertyTypeChange={(val) => {
          setPropertyType(val);
          setPage(1);
        }}
        status={status}
        onStatusChange={(val) => {
          setStatus(val);
          setPage(1);
        }}
        areaId={areaId}
        onAreaIdChange={(val) => {
          setAreaId(val);
          setPage(1);
        }}
        minPrice={minPrice}
        onMinPriceChange={(val) => {
          setMinPrice(val);
          setPage(1);
        }}
        maxPrice={maxPrice}
        onMaxPriceChange={(val) => {
          setMaxPrice(val);
          setPage(1);
        }}
        areas={areas}
        hasActiveFilters={hasActiveFilters}
        onReset={handleResetFilters}
      />

      {/* Properties Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div
              key={n}
              className="h-80 animate-pulse rounded-2xl border border-slate-200 bg-white"
            />
          ))}
        </div>
      ) : properties.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white py-16 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 text-brand-600">
            <Building2 className="h-6 w-6" />
          </div>
          <h3 className="mt-4 text-base font-bold text-slate-900">
            No properties found
          </h3>
          <p className="mt-1 max-w-sm text-xs text-slate-500">
            {hasActiveFilters
              ? "No units match your active filter criteria. Try adjusting or resetting filters."
              : "Your company inventory is empty. Add your first property unit to get started."}
          </p>
        </div>
      ) : (
        <div
          className={`grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 ${
            isFetching ? "opacity-70 transition-opacity" : ""
          }`}
        >
          {properties.map((property) => (
            <PropertyCard
              key={property.id}
              property={property}
              canManage={canManage}
              onView={(prop) => setViewingProperty(prop)}
              onEdit={(prop) => {
                setEditingProperty(prop);
                setIsModalOpen(true);
              }}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex flex-col items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-3.5 text-xs text-slate-600 sm:flex-row">
          <p>
            Page <span className="font-bold text-slate-900">{page}</span> of{" "}
            <span className="font-bold text-slate-900">{totalPages}</span> (
            {totalCount} total units)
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

      <PropertyDetailsModal
        key={viewingProperty ? `view-${viewingProperty.id}` : "view-closed"}
        property={viewingProperty}
        canManage={canManage}
        onClose={() => setViewingProperty(null)}
        onEdit={(prop) => {
          setEditingProperty(prop);
          setIsModalOpen(true);
        }}
      />
      <PropertyFormModal
        key={
          isModalOpen
            ? `form-${editingProperty?.id ?? "create"}`
            : "form-closed"
        }
        isOpen={isModalOpen}
        editingProperty={editingProperty}
        onClose={() => setIsModalOpen(false)}
      />
    </div>
  );
}
