import {
  type PropertyType,
  type PropertyStatus,
} from "../../store/slices/propertiesApiSlice";

export const PROPERTY_TYPES_CONFIG: Record<PropertyType, { label: string }> = {
  APARTMENT: { label: "Apartment" },
  VILLA: { label: "Villa" },
  TOWNHOUSE: { label: "Townhouse" },
  TWIN_HOUSE: { label: "Twin House" },
  CHALET: { label: "Chalet" },
  DUPLEX: { label: "Duplex" },
  STUDIO: { label: "Studio" },
  OFFICE: { label: "Office" },
  SHOP: { label: "Commercial Shop" },
  LAND: { label: "Land" },
  OTHER: { label: "Other" },
};

export const PROPERTY_TYPES_LIST = Object.keys(
  PROPERTY_TYPES_CONFIG,
) as PropertyType[];

export const PROPERTY_STATUS_CONFIG: Record<
  PropertyStatus,
  { label: string; badge: string; cardStyle: string }
> = {
  AVAILABLE: {
    label: "Available",
    badge: "bg-emerald-50 text-emerald-700 border-emerald-200",
    cardStyle: "border-emerald-200 bg-emerald-50 text-emerald-700",
  },
  RESERVED: {
    label: "Reserved",
    badge: "bg-amber-50 text-amber-700 border-amber-200",
    cardStyle: "border-amber-200 bg-amber-50 text-amber-700",
  },
  SOLD: {
    label: "Sold",
    badge: "bg-rose-50 text-rose-700 border-rose-200",
    cardStyle: "border-rose-200 bg-rose-50 text-rose-700",
  },
  RENTED: {
    label: "Rented",
    badge: "bg-sky-50 text-sky-700 border-sky-200",
    cardStyle: "border-sky-200 bg-sky-50 text-sky-700",
  },
  INACTIVE: {
    label: "Inactive",
    badge: "bg-slate-100 text-slate-600 border-slate-200",
    cardStyle: "border-slate-200 bg-slate-100 text-slate-600",
  },
};

export const PROPERTY_STATUS_LIST = Object.keys(
  PROPERTY_STATUS_CONFIG,
) as PropertyStatus[];
