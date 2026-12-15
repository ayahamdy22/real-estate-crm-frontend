import { useState, type FormEvent, type ChangeEvent } from "react";
import {
  X,
  Loader2,
  Building2,
  MapPin,
  BedDouble,
  Bath,
  Maximize2,
} from "lucide-react";
import {
  type Property,
  type PropertyType,
  type PropertyStatus,
  useCreatePropertyMutation,
  useUpdatePropertyMutation,
} from "../../../store/slices/propertiesApiSlice";
import { useGetAreasQuery } from "../../../store/slices/areasApiSlice";
import {
  PROPERTY_TYPES_CONFIG,
  PROPERTY_TYPES_LIST,
  PROPERTY_STATUS_CONFIG,
  PROPERTY_STATUS_LIST,
  VALIDATION_LIMITS,
} from "../../../common/constants";
import { extractArray } from "../../../common/utils";
import { useAppDispatch } from "../../../store/store";
import { showNotification } from "../../../store/slices/uiSlice";
import PropertyImagesSection from "./PropertyImagesSection";

interface PropertyFormModalProps {
  isOpen: boolean;
  editingProperty: Property | null;
  onClose: () => void;
  onCreated?: (createdProperty: Property) => void;
}

export default function PropertyFormModal({
  isOpen,
  editingProperty,
  onClose,
  onCreated,
}: PropertyFormModalProps) {
  const dispatch = useAppDispatch();
  const { data: areasRes } = useGetAreasQuery(undefined, { skip: !isOpen });
  const areas = extractArray<{ id: number; name: string }>(areasRes);

  const [createProperty, { isLoading: isCreating }] =
    useCreatePropertyMutation();
  const [updateProperty, { isLoading: isUpdating }] =
    useUpdatePropertyMutation();
  const isSubmitting = isCreating || isUpdating;

  const [form, setForm] = useState(() => ({
    title: editingProperty?.title || "",
    description: editingProperty?.description || "",
    price: editingProperty?.price ? String(Number(editingProperty.price)) : "",
    areaId: editingProperty?.areaId ? String(editingProperty.areaId) : "",
    propertyType: (editingProperty?.propertyType ||
      "APARTMENT") as PropertyType,
    status: (editingProperty?.status || "AVAILABLE") as PropertyStatus,
    bedrooms:
      editingProperty?.bedrooms !== null &&
      editingProperty?.bedrooms !== undefined
        ? String(editingProperty.bedrooms)
        : "",
    bathrooms:
      editingProperty?.bathrooms !== null &&
      editingProperty?.bathrooms !== undefined
        ? String(editingProperty.bathrooms)
        : "",
    sizeSqm:
      editingProperty?.sizeSqm !== null &&
      editingProperty?.sizeSqm !== undefined
        ? String(Number(editingProperty.sizeSqm))
        : "",
  }));

  const existingImages = editingProperty?.images || [];
  const [removedImageIds, setRemovedImageIds] = useState<number[]>([]);

  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [filePreviews, setFilePreviews] = useState<string[]>([]);

  const [urlInput, setUrlInput] = useState("");
  const [imageUrls, setImageUrls] = useState<string[]>([]);

  const [errorMsg, setErrorMsg] = useState("");

  if (!isOpen) return null;

  const activeExistingCount = existingImages.filter(
    (img) => !removedImageIds.includes(img.id),
  ).length;
  const totalImagesCount =
    activeExistingCount + selectedFiles.length + imageUrls.length;

  const handleToggleRemoveExisting = (imageId: number) => {
    setRemovedImageIds((prev) =>
      prev.includes(imageId)
        ? prev.filter((id) => id !== imageId)
        : [...prev, imageId],
    );
  };

  const handleFileSelect = (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;

    const remainingSlots = Math.max(
      0,
      10 - activeExistingCount - imageUrls.length,
    );
    const combined = [...selectedFiles, ...files].slice(0, remainingSlots);
    setSelectedFiles(combined);
    setFilePreviews(combined.map((file) => URL.createObjectURL(file)));
  };

  const removeFile = (index: number) => {
    const updated = selectedFiles.filter((_, idx) => idx !== index);
    setSelectedFiles(updated);
    setFilePreviews(updated.map((file) => URL.createObjectURL(file)));
  };

  const handleAddUrl = () => {
    const trimmed = urlInput.trim();
    if (!trimmed) return;

    if (!/^https?:\/\/.+/i.test(trimmed)) {
      setErrorMsg(
        "Please enter a valid image URL starting with http:// or https://",
      );
      return;
    }
    if (totalImagesCount >= 10) {
      setErrorMsg("Maximum 10 images allowed per property.");
      return;
    }
    if (imageUrls.includes(trimmed)) {
      setErrorMsg("This image URL is already added.");
      return;
    }

    setErrorMsg("");
    setImageUrls((prev) => [...prev, trimmed]);
    setUrlInput("");
  };

  const removeUrl = (index: number) => {
    setImageUrls((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    if (form.title.trim().length < 3) {
      setErrorMsg("Property title must be at least 3 characters.");
      return;
    }
    if (!form.areaId) {
      setErrorMsg("Please select an area for this property.");
      return;
    }
    if (!form.price || Number(form.price) <= 0) {
      setErrorMsg("Please enter a valid property price.");
      return;
    }

    const basePayload = {
      title: form.title.trim(),
      price: Number(form.price),
      areaId: Number(form.areaId),
      propertyType: form.propertyType,
      status: form.status,
      ...(form.description.trim() && { description: form.description.trim() }),
      ...(form.bedrooms !== "" && { bedrooms: Number(form.bedrooms) }),
      ...(form.bathrooms !== "" && { bathrooms: Number(form.bathrooms) }),
      ...(form.sizeSqm !== "" && { sizeSqm: Number(form.sizeSqm) }),
    };

    try {
      if (editingProperty) {
        await updateProperty({
          id: editingProperty.id,
          ...basePayload,
          ...(imageUrls.length > 0 && { images: imageUrls }),
          ...(selectedFiles.length > 0 && { imagesFiles: selectedFiles }),
          ...(removedImageIds.length > 0 && { removedImageIds }),
        }).unwrap();
        dispatch(
          showNotification({
            type: "success",
            message: "Property updated successfully.",
          }),
        );
        onClose();
      } else {
        const newProp = await createProperty({
          ...basePayload,
          ...(imageUrls.length > 0 && { images: imageUrls }),
          ...(selectedFiles.length > 0 && { imagesFiles: selectedFiles }),
        }).unwrap();
        dispatch(
          showNotification({
            type: "success",
            message: "New property added to inventory!",
          }),
        );
        onClose();
        onCreated?.(newProp);
      }
    } catch (err: unknown) {
      const msg =
        (err as { data?: { message?: string | string[] } })?.data?.message ||
        "Failed to save property.";
      setErrorMsg(Array.isArray(msg) ? msg[0] : msg);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs"
        onClick={onClose}
      />

      <div className="relative z-10 flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl animate-fade-in">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              {editingProperty ? "Edit Property Unit" : "Add New Property"}
            </h2>
            <p className="text-xs text-slate-500">
              List a unit in your company inventory for smart lead matching
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="overflow-y-auto p-6 space-y-5">
          {errorMsg && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700">
              {errorMsg}
            </div>
          )}

          {/* Title & Area */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Unit Title *
              </label>
              <div className="relative">
                <Building2 className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="Luxury 3BR Apartment - Fifth Settlement"
                  className="w-full rounded-xl border border-slate-200 py-2.5 pr-3 pl-10 text-sm focus:border-brand-600 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Location / Area *
              </label>
              <div className="relative">
                <MapPin className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <select
                  required
                  value={form.areaId}
                  onChange={(e) => setForm({ ...form, areaId: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pr-3 pl-10 text-sm focus:border-brand-600 focus:outline-none"
                >
                  <option value="">Select Area</option>
                  {areas.map((area) => (
                    <option key={area.id} value={area.id}>
                      {area.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Type, Status, Price */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Property Type *
              </label>
              <select
                value={form.propertyType}
                onChange={(e) =>
                  setForm({
                    ...form,
                    propertyType: e.target.value as PropertyType,
                  })
                }
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-medium focus:border-brand-600 focus:outline-none"
              >
                {PROPERTY_TYPES_LIST.map((pt) => (
                  <option key={pt} value={pt}>
                    {PROPERTY_TYPES_CONFIG[pt].label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Unit Status
              </label>
              <select
                value={form.status}
                onChange={(e) =>
                  setForm({ ...form, status: e.target.value as PropertyStatus })
                }
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-medium focus:border-brand-600 focus:outline-none"
              >
                {PROPERTY_STATUS_LIST.map((st) => (
                  <option key={st} value={st}>
                    {PROPERTY_STATUS_CONFIG[st].label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Total Price (EGP) *
              </label>
              <input
                type="text"
                inputMode="decimal"
                dir="ltr"
                required
                value={form.price}
                onChange={(e) =>
                  setForm({
                    ...form,
                    price: e.target.value.replace(/[^0-9.]/g, ""),
                  })
                }
                placeholder="4500000"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-brand-600 focus:outline-none"
              />
            </div>
          </div>

          {/* Bedrooms, Bathrooms, Area Size */}
          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Bedrooms
              </label>
              <div className="relative">
                <BedDouble className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  inputMode="numeric"
                  dir="ltr"
                  maxLength={2}
                  value={form.bedrooms}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      bedrooms: e.target.value.replace(/\D/g, ""),
                    })
                  }
                  placeholder="3"
                  className="w-full rounded-xl border border-slate-200 py-2.5 pr-3 pl-9 text-sm focus:border-brand-600 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Bathrooms
              </label>
              <div className="relative">
                <Bath className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  inputMode="numeric"
                  dir="ltr"
                  maxLength={2}
                  value={form.bathrooms}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      bathrooms: e.target.value.replace(/\D/g, ""),
                    })
                  }
                  placeholder="2"
                  className="w-full rounded-xl border border-slate-200 py-2.5 pr-3 pl-9 text-sm focus:border-brand-600 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Area (m²)
              </label>
              <div className="relative">
                <Maximize2 className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  inputMode="decimal"
                  dir="ltr"
                  value={form.sizeSqm}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      sizeSqm: e.target.value.replace(/[^0-9.]/g, ""),
                    })
                  }
                  placeholder="185"
                  className="w-full rounded-xl border border-slate-200 py-2.5 pr-3 pl-9 text-sm focus:border-brand-600 focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Description & Highlights
            </label>
            <textarea
              rows={3}
              maxLength={VALIDATION_LIMITS.NOTES_MAX}
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
              placeholder="Corner unit overlooking main landscape, super lux finishing, immediate delivery..."
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-brand-600 focus:outline-none"
            />
          </div>

          <PropertyImagesSection
            existingImages={existingImages}
            removedImageIds={removedImageIds}
            onToggleRemoveExisting={handleToggleRemoveExisting}
            urlInput={urlInput}
            onUrlInputChange={setUrlInput}
            imageUrls={imageUrls}
            onAddUrl={handleAddUrl}
            onRemoveUrl={removeUrl}
            filePreviews={filePreviews}
            onFileSelect={handleFileSelect}
            onRemoveFile={removeFile}
          />

          {/* Footer Actions */}
          <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-2 text-sm font-semibold text-white shadow-sm hover:bg-brand-700 disabled:opacity-60"
            >
              {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>{editingProperty ? "Save Changes" : "Add Property"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
