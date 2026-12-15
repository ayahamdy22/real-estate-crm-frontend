import { type ChangeEvent } from "react";
import { UploadCloud, Trash2, Link2, Plus } from "lucide-react";
import { type PropertyImage } from "../../../store/slices/propertiesApiSlice";
import { getPropertyImageUrl } from "../../../common/utils";

interface PropertyImagesSectionProps {
  existingImages: PropertyImage[];
  removedImageIds: number[];
  onToggleRemoveExisting: (imageId: number) => void;
  urlInput: string;
  onUrlInputChange: (value: string) => void;
  imageUrls: string[];
  onAddUrl: () => void;
  onRemoveUrl: (index: number) => void;
  filePreviews: string[];
  onFileSelect: (e: ChangeEvent<HTMLInputElement>) => void;
  onRemoveFile: (index: number) => void;
}

export default function PropertyImagesSection({
  existingImages,
  removedImageIds,
  onToggleRemoveExisting,
  urlInput,
  onUrlInputChange,
  imageUrls,
  onAddUrl,
  onRemoveUrl,
  filePreviews,
  onFileSelect,
  onRemoveFile,
}: PropertyImagesSectionProps) {
  const activeExistingCount = existingImages.filter(
    (img) => !removedImageIds.includes(img.id),
  ).length;
  const totalImagesCount =
    activeExistingCount + imageUrls.length + filePreviews.length;
  const isMaxReached = totalImagesCount >= 10;

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <label className="text-xs font-semibold text-slate-700">
          Property Photos ({totalImagesCount}/10)
        </label>
        <span className="text-[11px] text-slate-400">
          Upload from device or paste external URLs
        </span>
      </div>

      {/* Paste URL Input */}
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Link2 className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="url"
            dir="ltr"
            value={urlInput}
            onChange={(e) => onUrlInputChange(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                onAddUrl();
              }
            }}
            placeholder="https://example.com/property-photo.jpg"
            className="w-full rounded-xl border border-slate-200 py-2 pr-3 pl-10 text-xs focus:border-brand-600 focus:outline-none"
          />
        </div>
        <button
          type="button"
          onClick={onAddUrl}
          disabled={!urlInput.trim() || isMaxReached}
          className="inline-flex shrink-0 items-center gap-1 rounded-xl border border-brand-200 bg-brand-50 px-3.5 py-2 text-xs font-semibold text-brand-700 hover:bg-brand-100 disabled:opacity-40"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>Add URL</span>
        </button>
      </div>

      {/* Upload From Device Dropzone */}
      <label
        className={`flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-200 bg-slate-50/60 p-4 text-center transition ${
          isMaxReached
            ? "cursor-not-allowed opacity-50"
            : "cursor-pointer hover:border-brand-500 hover:bg-brand-50/30"
        }`}
      >
        <UploadCloud className="h-6 w-6 text-brand-600" />
        <span className="mt-1.5 text-xs font-semibold text-slate-700">
          Click to upload files from your device
        </span>
        <span className="mt-0.5 text-[11px] text-slate-400">
          PNG, JPG, WEBP supported
        </span>
        <input
          type="file"
          accept="image/*"
          multiple
          disabled={isMaxReached}
          onChange={onFileSelect}
          className="hidden"
        />
      </label>

      {/* Previews: Existing + New URLs + New Files */}
      {(existingImages.length > 0 ||
        imageUrls.length > 0 ||
        filePreviews.length > 0) && (
        <div className="grid grid-cols-4 gap-2.5 sm:grid-cols-5">
          {existingImages.map((img, idx) => {
            const isMarkedForRemoval = removedImageIds.includes(img.id);
            const src = getPropertyImageUrl(img.url);
            return (
              <div
                key={`existing-${img.id}`}
                className={`group relative h-16 overflow-hidden rounded-lg border bg-slate-100 ${
                  isMarkedForRemoval
                    ? "border-rose-300 opacity-45"
                    : "border-slate-200"
                }`}
              >
                {src && (
                  <img
                    src={src}
                    alt={`Saved ${idx + 1}`}
                    className="h-full w-full object-cover"
                  />
                )}
                <span className="absolute bottom-1 left-1 rounded bg-slate-900/80 px-1 text-[9px] font-bold text-white">
                  {isMarkedForRemoval ? "Removed" : "Saved"}
                </span>
                <button
                  type="button"
                  onClick={() => onToggleRemoveExisting(img.id)}
                  title={isMarkedForRemoval ? "Keep photo" : "Remove photo"}
                  className={`absolute top-1 right-1 rounded-md p-1 text-white ${
                    isMarkedForRemoval
                      ? "bg-emerald-600 hover:bg-emerald-700"
                      : "bg-rose-600 opacity-90 hover:opacity-100"
                  }`}
                >
                  <Trash2 className="h-3 w-3" />
                </button>
              </div>
            );
          })}

          {imageUrls.map((url, idx) => (
            <div
              key={`url-${url}`}
              className="group relative h-16 overflow-hidden rounded-lg border border-brand-200 bg-slate-100"
            >
              <img
                src={url}
                alt={`URL ${idx + 1}`}
                className="h-full w-full object-cover"
              />
              <span className="absolute bottom-1 left-1 rounded bg-brand-600/90 px-1 text-[9px] font-bold text-white">
                URL
              </span>
              <button
                type="button"
                onClick={() => onRemoveUrl(idx)}
                className="absolute top-1 right-1 rounded-md bg-rose-600 p-1 text-white opacity-90 hover:opacity-100"
              >
                <Trash2 className="h-3 w-3" />
              </button>
            </div>
          ))}

          {filePreviews.map((src, idx) => (
            <div
              key={`file-${src}`}
              className="group relative h-16 overflow-hidden rounded-lg border border-slate-200 bg-slate-100"
            >
              <img
                src={src}
                alt={`File ${idx + 1}`}
                className="h-full w-full object-cover"
              />
              <span className="absolute bottom-1 left-1 rounded bg-slate-800/80 px-1 text-[9px] font-bold text-white">
                File
              </span>
              <button
                type="button"
                onClick={() => onRemoveFile(idx)}
                className="absolute top-1 right-1 rounded-md bg-rose-600 p-1 text-white opacity-90 hover:opacity-100"
              >
                <Trash2 className="h-3 w-3" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
