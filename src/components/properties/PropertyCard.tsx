import {
  MapPin,
  BedDouble,
  Bath,
  Maximize2,
  Pencil,
  Trash2,
  Building2,
  Image as ImageIcon,
  UserCheck,
} from "lucide-react";
import { type Property } from "../../store/slices/propertiesApiSlice";
import {
  PROPERTY_TYPES_CONFIG,
  PROPERTY_STATUS_CONFIG,
} from "../../common/constants";
import { formatCompactPrice, getPropertyImageUrl } from "../../common/utils";
import { useState } from "react";
import ConfirmDialog from "../../common/ui/ConfirmDialog";

interface PropertyCardProps {
  property: Property;
  canManage: boolean;
  onView: (property: Property) => void;
  onEdit: (property: Property) => void;
  onDelete: (property: Property) => void;
}

export default function PropertyCard({
  property,
  canManage,
  onView,
  onEdit,
  onDelete,
}: PropertyCardProps) {
  const statusCfg =
    PROPERTY_STATUS_CONFIG[property.status] || PROPERTY_STATUS_CONFIG.AVAILABLE;

  const typeLabel =
    PROPERTY_TYPES_CONFIG[property.propertyType]?.label ||
    property.propertyType;
  const coverImage = getPropertyImageUrl(property.images?.[0]?.url);

  const reservedLead =
    property.status === "RESERVED"
      ? property.interactions?.[0]?.lead
      : undefined;

  const [confirmOpen, setConfirmOpen] = useState(false);
  return (
    <div
      onClick={() => onView(property)}
      className="group flex cursor-pointer flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xs transition hover:border-brand-500/40 hover:shadow-md"
    >
      {/* Cover Image */}
      <div className="relative h-48 w-full overflow-hidden bg-slate-100">
        {coverImage ? (
          <img
            src={coverImage}
            alt={property.title}
            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-slate-100 to-brand-50/60 text-slate-400">
            <Building2 className="h-10 w-10 text-brand-500/40" />
            <span className="mt-1.5 text-[11px] font-medium">No Image</span>
          </div>
        )}

        {/* Top Badges */}
        <div className="absolute top-3 right-3 left-3 flex items-center justify-between gap-2">
          <span className="rounded-lg bg-slate-900/75 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-xs">
            {typeLabel}
          </span>

          <span
            className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold shadow-2xs ${statusCfg.badge}`}
          >
            {statusCfg.label}
          </span>
        </div>

        {/* Images Count Pill */}
        {property.images?.length > 1 && (
          <div className="absolute right-3 bottom-2.5 inline-flex items-center gap-1 rounded-md bg-slate-900/70 px-2 py-0.5 text-[11px] font-medium text-white">
            <ImageIcon className="h-3 w-3" />
            <span>{property.images.length}</span>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="flex flex-1 flex-col justify-between p-5">
        <div>
          <div className="flex items-start justify-between gap-2">
            <h3 className="line-clamp-1 text-base font-bold text-slate-900 group-hover:text-brand-600">
              {property.title}
            </h3>
          </div>

          <p className="mt-1 flex items-center gap-1 text-xs text-slate-500">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-brand-600" />
            <span className="truncate">
              {property.area?.name || "Area not specified"}
              {property.area?.city ? `, ${property.area.city}` : ""}
            </span>
          </p>

          {reservedLead && (
            <div className="mt-2 inline-flex items-center gap-1.5 rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber-800">
              <UserCheck className="h-3.5 w-3.5 shrink-0 text-amber-600" />
              <span className="truncate">Reserved: {reservedLead.name}</span>
            </div>
          )}

          {property.description && (
            <p className="mt-2.5 line-clamp-2 text-xs text-slate-500">
              {property.description}
            </p>
          )}
        </div>

        <div className="mt-4 space-y-3 border-t border-slate-100 pt-3.5">
          {/* Specs Row */}
          <div className="flex items-center gap-4 text-xs font-medium text-slate-600">
            {property.bedrooms != null && (
              <span className="inline-flex items-center gap-1">
                <BedDouble className="h-3.5 w-3.5 text-slate-400" />
                <span>{property.bedrooms} Beds</span>
              </span>
            )}
            {property.bathrooms != null && (
              <span className="inline-flex items-center gap-1">
                <Bath className="h-3.5 w-3.5 text-slate-400" />
                <span>{property.bathrooms} Baths</span>
              </span>
            )}
            {property.sizeSqm != null && (
              <span className="inline-flex items-center gap-1">
                <Maximize2 className="h-3.5 w-3.5 text-slate-400" />
                <span>{Number(property.sizeSqm)} m²</span>
              </span>
            )}
          </div>

          {/* Price & Admin Actions */}
          <div className="flex items-center justify-between pt-1">
            <p className="text-base font-extrabold text-brand-600">
              {formatCompactPrice(property.price)}
            </p>

            {canManage && (
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onEdit(property);
                  }}
                  title="Edit Property"
                  className="rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
                >
                  <Pencil className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setConfirmOpen(true);
                  }}
                  title="Delete Property"
                  className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
      <ConfirmDialog
        isOpen={confirmOpen}
        title="Delete property"
        description={`Are you sure you want to delete "${property.title}"?`}
        confirmLabel="Delete"
        onCancel={() => setConfirmOpen(false)}
        onConfirm={() => {
          setConfirmOpen(false);
          onDelete(property);
        }}
      />
    </div>
  );
}
