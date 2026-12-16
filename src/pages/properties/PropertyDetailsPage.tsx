import { useEffect, useState, useCallback } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import {
  ArrowLeft,
  MapPin,
  BedDouble,
  Bath,
  Maximize2,
  Building2,
  Pencil,
  Trash2,
  ChevronLeft,
  ChevronRight,
  ZoomIn,
  Calendar,
} from "lucide-react";
import {
  useGetPropertyByIdQuery,
  useDeletePropertyMutation,
} from "../../store/slices/propertiesApiSlice";
import {
  PROPERTY_TYPES_CONFIG,
  PROPERTY_STATUS_CONFIG,
} from "../../common/constants";
import { formatCompactPrice, getPropertyImageUrl } from "../../common/utils";
import { useAppDispatch, useAppSelector } from "../../store/store";
import { showNotification } from "../../store/slices/uiSlice";
import PropertyReservationSection from "../../components/properties/details/PropertyReservationSection";
import PropertyMatchingLeadsSection from "../../components/properties/details/PropertyMatchingLeadsSection";
import PropertyImageLightbox from "../../components/properties/details/PropertyImageLightbox";
import { PropertyFormModal } from "../../components/properties/form";

export default function PropertyDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();

  const { user } = useAppSelector((state) => state.auth);
  const canManage =
    user?.role === "OWNER" ||
    user?.role === "ADMIN" ||
    user?.role === "SALES_MANAGER";

  const propertyId = Number(id);

  const {
    data: property,
    isLoading,
    isError,
  } = useGetPropertyByIdQuery(propertyId, {
    skip: !propertyId || Number.isNaN(propertyId),
  });

  const [deleteProperty, { isLoading: isDeleting }] =
    useDeletePropertyMutation();

  const [activeIndex, setActiveIndex] = useState(0);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [preselectedLeadId, setPreselectedLeadId] = useState<number | null>(
    null,
  );

  const images = (property?.images || [])
    .map((img, idx) => ({
      id: img.id ?? idx,
      url: getPropertyImageUrl(img.url),
    }))
    .filter((img): img is { id: number; url: string } => Boolean(img.url));

  const handlePrev = useCallback(() => {
    if (images.length <= 1) return;
    setActiveIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1));
  }, [images.length]);

  const handleNext = useCallback(() => {
    if (images.length <= 1) return;
    setActiveIndex((prev) => (prev === images.length - 1 ? 0 : prev + 1));
  }, [images.length]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isLightboxOpen) {
        setIsLightboxOpen(false);
      }
      if (e.key === "ArrowLeft") handlePrev();
      if (e.key === "ArrowRight") handleNext();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isLightboxOpen, handlePrev, handleNext]);

  const handleDelete = async () => {
    if (!property) return;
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
      navigate("/properties");
    } catch {
      dispatch(
        showNotification({
          type: "error",
          message: "Failed to delete property.",
        }),
      );
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="h-10 w-48 animate-pulse rounded-xl bg-slate-200" />
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="h-[460px] animate-pulse rounded-2xl bg-white border border-slate-200 lg:col-span-7" />
          <div className="h-[460px] animate-pulse rounded-2xl bg-white border border-slate-200 lg:col-span-5" />
        </div>
      </div>
    );
  }

  if (isError || !property) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white py-20 text-center">
        <Building2 className="h-12 w-12 text-slate-300" />
        <h2 className="mt-4 text-lg font-bold text-slate-900">
          Property Not Found
        </h2>
        <p className="mt-1 max-w-sm text-xs text-slate-500">
          This unit may have been removed or you do not have permission to view
          it.
        </p>
        <Link
          to="/properties"
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-brand-600 px-4 py-2 text-xs font-semibold text-white hover:bg-brand-700"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Properties</span>
        </Link>
      </div>
    );
  }

  const safeIndex = activeIndex < images.length ? activeIndex : 0;
  const currentImage = images[safeIndex]?.url || null;

  const typeLabel =
    PROPERTY_TYPES_CONFIG[property.propertyType]?.label ||
    property.propertyType;
  const statusCfg =
    PROPERTY_STATUS_CONFIG[property.status] || PROPERTY_STATUS_CONFIG.AVAILABLE;

  const primaryCompanyLink = property.companies?.[0];
  const companyName = primaryCompanyLink?.company?.name;
  const partnerType = primaryCompanyLink?.partnerType;

  return (
    <div className="space-y-6">
      {/* Top Navigation & Action Bar */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigate("/properties")}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 shadow-2xs transition hover:bg-slate-50 hover:text-slate-900"
            title="Back to Properties"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>

          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-lg bg-brand-50 px-2.5 py-0.5 text-xs font-bold text-brand-700">
                {typeLabel}
              </span>
              <span
                className={`rounded-full border px-2.5 py-0.5 text-xs font-bold ${statusCfg.badge}`}
              >
                {statusCfg.label}
              </span>
              <span className="text-xs font-medium text-slate-400">
                Unit #{property.id}
              </span>
            </div>
            <h1 className="mt-1 text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
              {property.title}
            </h1>
          </div>
        </div>

        {canManage && (
          <div className="flex items-center gap-2 self-end sm:self-center">
            <button
              type="button"
              onClick={() => setIsEditModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-2xs transition hover:bg-slate-50"
            >
              <Pencil className="h-3.5 w-3.5" />
              <span>Edit Unit</span>
            </button>

            <button
              type="button"
              disabled={isDeleting}
              onClick={handleDelete}
              className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50/70 px-3.5 py-2 text-xs font-semibold text-rose-700 transition hover:bg-rose-100 disabled:opacity-50"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Delete</span>
            </button>
          </div>
        )}
      </div>

      {/* Main Two-Column Layout */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
        {/* Left Column (7 cols): Gallery, Specs & Description */}
        <div className="space-y-6 lg:col-span-7">
          {/* Image Gallery Card */}
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs space-y-3">
            <div className="group/img relative h-72 w-full overflow-hidden rounded-xl bg-slate-100 sm:h-96">
              {currentImage ? (
                <>
                  <img
                    src={currentImage}
                    alt={`${property.title} - ${safeIndex + 1}`}
                    onClick={() => setIsLightboxOpen(true)}
                    className="h-full w-full cursor-zoom-in object-cover transition duration-300 group-hover/img:scale-[1.02]"
                  />
                  <button
                    type="button"
                    onClick={() => setIsLightboxOpen(true)}
                    className="absolute top-3 right-3 inline-flex items-center gap-1.5 rounded-lg bg-slate-900/70 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-xs transition hover:bg-slate-900/90"
                  >
                    <ZoomIn className="h-3.5 w-3.5" />
                    <span>Full Screen</span>
                  </button>
                </>
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-slate-100 to-brand-50/60 text-slate-400">
                  <Building2 className="h-14 w-14 text-brand-500/40" />
                  <span className="mt-2 text-xs font-medium">
                    No images uploaded for this unit
                  </span>
                </div>
              )}

              {images.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={handlePrev}
                    aria-label="Previous image"
                    className="absolute top-1/2 left-3 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-slate-900/65 text-white transition hover:bg-slate-900/85"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={handleNext}
                    aria-label="Next image"
                    className="absolute top-1/2 right-3 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-slate-900/65 text-white transition hover:bg-slate-900/85"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                  <span className="absolute right-3 bottom-3 rounded-lg bg-slate-900/75 px-2.5 py-1 text-xs font-semibold text-white">
                    {safeIndex + 1} / {images.length}
                  </span>
                </>
              )}
            </div>

            {images.length > 1 && (
              <div className="flex gap-2.5 overflow-x-auto pb-1">
                {images.map((img, idx) => {
                  const isSelected = idx === safeIndex;
                  return (
                    <button
                      key={img.id}
                      type="button"
                      onClick={() => setActiveIndex(idx)}
                      className={`h-16 w-24 shrink-0 overflow-hidden rounded-xl border-2 transition ${
                        isSelected
                          ? "border-brand-600 ring-2 ring-brand-600/20"
                          : "border-transparent opacity-70 hover:opacity-100"
                      }`}
                    >
                      <img
                        src={img.url}
                        alt={`Thumbnail ${idx + 1}`}
                        className="h-full w-full object-cover"
                      />
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Location, Specs & Description Card */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
              <div className="flex flex-wrap items-center gap-3 text-sm text-slate-600">
                <span className="inline-flex items-center gap-1.5 font-medium">
                  <MapPin className="h-4 w-4 text-brand-600" />
                  <span>
                    {property.area?.name || "Area not specified"}
                    {property.area?.city ? `, ${property.area.city}` : ""}
                  </span>
                </span>

                {companyName && (
                  <span className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">
                    <Building2 className="h-3.5 w-3.5 text-brand-600" />
                    <span>{companyName}</span>
                    {partnerType && (
                      <span className="text-slate-400">({partnerType})</span>
                    )}
                  </span>
                )}
              </div>

              {property.createdAt && (
                <span className="inline-flex items-center gap-1 text-xs text-slate-400">
                  <Calendar className="h-3.5 w-3.5" />
                  <span>
                    Listed {new Date(property.createdAt).toLocaleDateString()}
                  </span>
                </span>
              )}
            </div>

            {/* Key Specs Grid */}
            <div className="grid grid-cols-3 gap-3">
              <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-4">
                <p className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                  <BedDouble className="h-4 w-4 text-brand-600" />
                  <span>Bedrooms</span>
                </p>
                <p className="mt-1.5 text-base font-bold text-slate-900">
                  {property.bedrooms != null ? property.bedrooms : "—"}
                </p>
              </div>

              <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-4">
                <p className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                  <Bath className="h-4 w-4 text-brand-600" />
                  <span>Bathrooms</span>
                </p>
                <p className="mt-1.5 text-base font-bold text-slate-900">
                  {property.bathrooms != null ? property.bathrooms : "—"}
                </p>
              </div>

              <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-4">
                <p className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                  <Maximize2 className="h-4 w-4 text-brand-600" />
                  <span>Area Size</span>
                </p>
                <p className="mt-1.5 text-base font-bold text-slate-900">
                  {property.sizeSqm != null
                    ? `${Number(property.sizeSqm)} m²`
                    : "—"}
                </p>
              </div>
            </div>

            {/* Description */}
            <div>
              <h2 className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                Description & Highlights
              </h2>
              {property.description ? (
                <p className="whitespace-pre-line rounded-xl border border-slate-100 bg-slate-50/50 p-4 text-sm leading-relaxed text-slate-700">
                  {property.description}
                </p>
              ) : (
                <p className="text-xs italic text-slate-400">
                  No additional description provided for this unit.
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Right Column (5 cols): Price, Reservation & Smart Matching Leads */}
        <div className="space-y-6 lg:col-span-5">
          {/* Price Summary Card */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Listed Price
            </p>
            <div className="mt-1 flex items-baseline justify-between gap-2">
              <p className="text-2xl font-extrabold text-brand-600 sm:text-3xl">
                {formatCompactPrice(property.price)}
              </p>
              {property.sizeSqm && Number(property.sizeSqm) > 0 && (
                <span className="text-xs font-medium text-slate-500">
                  ~
                  {formatCompactPrice(
                    Math.round(
                      Number(property.price) / Number(property.sizeSqm),
                    ),
                  )}{" "}
                  / m²
                </span>
              )}
            </div>
          </div>

          {/* Reservation Status & Form */}
          <PropertyReservationSection
            property={property}
            preselectedLeadId={preselectedLeadId}
          />

          {/* Smart Matching & Nearest Leads */}
          <PropertyMatchingLeadsSection
            propertyId={property.id}
            isAvailable={property.status === "AVAILABLE"}
            onQuickReserve={(leadId) => setPreselectedLeadId(leadId)}
          />
        </div>
      </div>

      {/* Lightbox & Edit Modal */}
      <PropertyImageLightbox
        isOpen={isLightboxOpen}
        title={property.title}
        images={images}
        activeIndex={safeIndex}
        onClose={() => setIsLightboxOpen(false)}
        onPrev={handlePrev}
        onNext={handleNext}
      />

      <PropertyFormModal
        key={isEditModalOpen ? `edit-${property.id}` : "edit-closed"}
        isOpen={isEditModalOpen}
        editingProperty={property}
        onClose={() => setIsEditModalOpen(false)}
      />
    </div>
  );
}
