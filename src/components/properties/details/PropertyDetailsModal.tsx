import { useEffect, useState, useCallback } from "react";
import {
  X,
  MapPin,
  BedDouble,
  Bath,
  Maximize2,
  Building2,
  Pencil,
  ChevronLeft,
  ChevronRight,
  ZoomIn,
} from "lucide-react";
import {
  useGetPropertyByIdQuery,
  type Property,
} from "../../../store/slices/propertiesApiSlice";
import {
  PROPERTY_TYPES_CONFIG,
  PROPERTY_STATUS_CONFIG,
} from "../../../common/constants";
import { formatCompactPrice, getPropertyImageUrl } from "../../../common/utils";
import PropertyReservationSection from "./PropertyReservationSection";
import PropertyImageLightbox from "./PropertyImageLightbox";
import PropertyMatchingLeadsSection from "./PropertyMatchingLeadsSection";

interface PropertyDetailsModalProps {
  property: Property | null;
  canManage: boolean;
  onClose: () => void;
  onEdit: (property: Property) => void;
}

export default function PropertyDetailsModal({
  property,
  canManage,
  onClose,
  onEdit,
}: PropertyDetailsModalProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);

  const { data: detailedProperty } = useGetPropertyByIdQuery(
    property?.id ?? 0,
    { skip: !property?.id },
  );

  const activeProperty = property ? (detailedProperty ?? property) : null;

  const primaryCompanyLink = activeProperty?.companies?.[0];
  const companyName = primaryCompanyLink?.company?.name;
  const partnerType = primaryCompanyLink?.partnerType;

  const images = (activeProperty?.images || [])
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

  const [preselectedLeadId, setPreselectedLeadId] = useState<number | null>(
    null,
  );

  useEffect(() => {
    if (!property) return;

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (isLightboxOpen) {
          setIsLightboxOpen(false);
        } else {
          onClose();
        }
      }
      if (e.key === "ArrowLeft") handlePrev();
      if (e.key === "ArrowRight") handleNext();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [property, isLightboxOpen, onClose, handlePrev, handleNext]);

  if (!activeProperty) return null;

  const safeIndex = activeIndex < images.length ? activeIndex : 0;
  const currentImage = images[safeIndex]?.url || null;
  const typeLabel =
    PROPERTY_TYPES_CONFIG[activeProperty.propertyType]?.label ||
    activeProperty.propertyType;
  const statusCfg =
    PROPERTY_STATUS_CONFIG[activeProperty.status] ||
    PROPERTY_STATUS_CONFIG.AVAILABLE;

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div
          className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs"
          onClick={onClose}
        />

        <div className="relative z-10 flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl animate-fade-in">
          <div className="flex shrink-0 items-center justify-between gap-3 border-b border-slate-100 bg-white px-6 py-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-lg bg-brand-50 px-2.5 py-1 text-xs font-bold text-brand-700">
                {typeLabel}
              </span>
              <span
                className={`rounded-full border px-2.5 py-0.5 text-xs font-bold ${statusCfg.badge}`}
              >
                {statusCfg.label}
              </span>
            </div>

            <div className="flex items-center gap-2">
              {canManage && (
                <button
                  type="button"
                  onClick={() => {
                    const target = activeProperty;
                    onClose();
                    onEdit(target);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  <span>Edit</span>
                </button>
              )}
              <button
                type="button"
                onClick={onClose}
                aria-label="Close property details"
                className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
          </div>

          <div className="space-y-6 overflow-y-auto p-6">
            <div className="space-y-3">
              <div className="group/img relative h-64 w-full overflow-hidden rounded-2xl bg-slate-100 sm:h-80">
                {currentImage ? (
                  <>
                    <img
                      src={currentImage}
                      alt={`${activeProperty.title} - ${safeIndex + 1}`}
                      onClick={() => setIsLightboxOpen(true)}
                      className="h-full w-full cursor-zoom-in object-cover transition duration-300 group-hover/img:scale-[1.02]"
                    />
                    <button
                      type="button"
                      onClick={() => setIsLightboxOpen(true)}
                      aria-label="Expand image"
                      className="absolute top-3 right-3 inline-flex items-center gap-1.5 rounded-lg bg-slate-900/70 px-2.5 py-1.5 text-xs font-semibold text-white backdrop-blur-xs transition hover:bg-slate-900/90"
                    >
                      <ZoomIn className="h-3.5 w-3.5" />
                      <span>Full Screen</span>
                    </button>
                  </>
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-slate-100 to-brand-50/60 text-slate-400">
                    <Building2 className="h-12 w-12 text-brand-500/40" />
                    <span className="mt-2 text-xs font-medium">
                      No images available for this property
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

            <div className="flex flex-col justify-between gap-3 border-b border-slate-100 pb-5 sm:flex-row sm:items-start">
              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  {activeProperty.title}
                </h2>
                <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-slate-500">
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="h-4 w-4 shrink-0 text-brand-600" />
                    <span>
                      {activeProperty.area?.name || "Area not specified"}
                      {activeProperty.area?.city
                        ? `, ${activeProperty.area.city}`
                        : ""}
                    </span>
                  </span>

                  {companyName && (
                    <span className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
                      <Building2 className="h-3.5 w-3.5 text-brand-600" />
                      <span>{companyName}</span>
                      {partnerType && (
                        <span className="text-slate-400">({partnerType})</span>
                      )}
                    </span>
                  )}
                </p>
              </div>

              <div className="sm:text-right">
                <p className="text-xs font-medium text-slate-400">
                  Listed Price
                </p>
                <p className="text-xl font-extrabold text-brand-600">
                  {formatCompactPrice(activeProperty.price)}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5">
                <p className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                  <BedDouble className="h-4 w-4 text-slate-400" />
                  <span>Bedrooms</span>
                </p>
                <p className="mt-1 text-sm font-bold text-slate-900">
                  {activeProperty.bedrooms != null
                    ? activeProperty.bedrooms
                    : "—"}
                </p>
              </div>

              <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5">
                <p className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                  <Bath className="h-4 w-4 text-slate-400" />
                  <span>Bathrooms</span>
                </p>
                <p className="mt-1 text-sm font-bold text-slate-900">
                  {activeProperty.bathrooms != null
                    ? activeProperty.bathrooms
                    : "—"}
                </p>
              </div>

              <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5">
                <p className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                  <Maximize2 className="h-4 w-4 text-slate-400" />
                  <span>Area Size</span>
                </p>
                <p className="mt-1 text-sm font-bold text-slate-900">
                  {activeProperty.sizeSqm != null
                    ? `${Number(activeProperty.sizeSqm)} m²`
                    : "—"}
                </p>
              </div>
            </div>

            <PropertyReservationSection
              property={activeProperty}
              preselectedLeadId={preselectedLeadId}
            />

            <PropertyMatchingLeadsSection
              propertyId={activeProperty.id}
              isAvailable={activeProperty.status === "AVAILABLE"}
              onQuickReserve={(leadId) => setPreselectedLeadId(leadId)}
            />

            {activeProperty.description && (
              <div>
                <h3 className="mb-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">
                  Description & Details
                </h3>
                <p className="whitespace-pre-line rounded-xl border border-slate-100 bg-slate-50/50 p-4 text-sm leading-relaxed text-slate-700">
                  {activeProperty.description}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      <PropertyImageLightbox
        isOpen={isLightboxOpen}
        title={activeProperty.title}
        images={images}
        activeIndex={safeIndex}
        onClose={() => setIsLightboxOpen(false)}
        onPrev={handlePrev}
        onNext={handleNext}
      />
    </>
  );
}
