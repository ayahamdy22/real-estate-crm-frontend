import { apiSlice } from "./apiSlice";

export type PropertyType =
  | "APARTMENT"
  | "VILLA"
  | "TOWNHOUSE"
  | "TWIN_HOUSE"
  | "CHALET"
  | "DUPLEX"
  | "STUDIO"
  | "OFFICE"
  | "SHOP"
  | "LAND"
  | "OTHER";

export type PropertyStatus =
  | "AVAILABLE"
  | "RESERVED"
  | "SOLD"
  | "RENTED"
  | "INACTIVE";

export interface PropertyImage {
  id: number;
  url: string;
  propertyId?: number;
}

export interface PropertyArea {
  id: number;
  name: string;
  city?: string;
}

export interface PropertyCompanyLink {
  id: number;
  companyId: number;
  propertyId: number;
  partnerType: "BROKER" | "DEVELOPER" | "AGENCY" | "OWNER" | "OTHER";
  commissionType?: "PERCENTAGE" | "FIXED" | null;
  commissionValue?: number | string | null;
  notes?: string | null;
  company?: {
    id: number;
    name: string;
  };
}

export interface PropertyCreator {
  id: number;
  name: string;
  email?: string;
}

export interface PropertyReservationInteraction {
  id: number;
  leadId: number;
  propertyId: number;
  userId?: number | null;
  type: "RESERVED" | string;
  notes?: string | null;
  createdAt: string;
  lead?: {
    id: number;
    name: string;
    phone?: string;
    status?: string;
  } | null;
  user?: {
    id: number;
    name: string;
  } | null;
}
export interface Property {
  id: number;
  title: string;
  description?: string | null;
  price: number | string;
  areaId: number;
  area?: PropertyArea;
  propertyType: PropertyType;
  bedrooms?: number | null;
  bathrooms?: number | null;
  sizeSqm?: number | string | null;
  status: PropertyStatus;
  images: PropertyImage[];
  companies?: PropertyCompanyLink[];
  creator?: PropertyCreator | null;
  createdBy?: number | null;
  createdAt?: string;
  updatedAt?: string;
  interactions?: PropertyReservationInteraction[];
}

export interface PaginatedPropertiesResponse {
  status: string;
  results: number;
  total: number;
  page: number;
  totalPages: number;
  data: Property[];
}

export interface CreatePropertyPayload {
  title: string;
  description?: string;
  price: number;
  areaId: number;
  propertyType: PropertyType;
  bedrooms?: number;
  bathrooms?: number;
  sizeSqm?: number;
  status?: PropertyStatus;
  images?: string[];
  imagesFiles?: File[];
}

export interface PropertyFilterParams {
  search?: string;
  propertyType?: PropertyType;
  status?: PropertyStatus;
  areaId?: number;
  minPrice?: number;
  maxPrice?: number;
  bedrooms?: number;
  sort?: string;
  page?: number;
  limit?: number;
}

export interface UpdatePropertyPayload extends Partial<
  Omit<CreatePropertyPayload, "imagesFiles">
> {
  id: number;
  imagesFiles?: File[];
  removedImageIds?: number[];
}

const buildPropertyFormData = (
  payload: Partial<UpdatePropertyPayload>,
): FormData => {
  const formData = new FormData();

  if (payload.title !== undefined) formData.append("title", payload.title);
  if (payload.description !== undefined)
    formData.append("description", payload.description);
  if (payload.price !== undefined)
    formData.append("price", String(payload.price));
  if (payload.areaId !== undefined)
    formData.append("areaId", String(payload.areaId));
  if (payload.propertyType !== undefined)
    formData.append("propertyType", payload.propertyType);
  if (payload.bedrooms !== undefined)
    formData.append("bedrooms", String(payload.bedrooms));
  if (payload.bathrooms !== undefined)
    formData.append("bathrooms", String(payload.bathrooms));
  if (payload.sizeSqm !== undefined)
    formData.append("sizeSqm", String(payload.sizeSqm));
  if (payload.status !== undefined) formData.append("status", payload.status);

  if (payload.images && payload.images.length > 0) {
    payload.images.forEach((url) => {
      formData.append("images[]", url);
    });
  }

  if (payload.imagesFiles && payload.imagesFiles.length > 0) {
    payload.imagesFiles.forEach((file) => {
      formData.append("imagesFiles", file);
    });
  }

  if (payload.removedImageIds && payload.removedImageIds.length > 0) {
    payload.removedImageIds.forEach((imgId) => {
      formData.append("removedImageIds[]", String(imgId));
    });
  }

  return formData;
};

export const propertiesApiSlice = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getProperties: builder.query<
      PaginatedPropertiesResponse,
      PropertyFilterParams | void
    >({
      query: (params) => ({
        url: "/properties",
        method: "GET",
        params: params || undefined,
      }),
      providesTags: (result) =>
        result?.data
          ? [
              ...result.data.map(({ id }) => ({
                type: "Property" as const,
                id,
              })),
              { type: "Property", id: "LIST" },
            ]
          : [{ type: "Property", id: "LIST" }],
    }),

    getPropertyById: builder.query<Property, number>({
      query: (id) => `/properties/${id}`,
      providesTags: (_result, _error, id) => [{ type: "Property", id }],
    }),

    createProperty: builder.mutation<Property, CreatePropertyPayload>({
      query: (payload) => ({
        url: "/properties",
        method: "POST",
        body: buildPropertyFormData(payload),
      }),
      invalidatesTags: [{ type: "Property", id: "LIST" }, "Dashboard"],
    }),

    updateProperty: builder.mutation<Property, UpdatePropertyPayload>({
      query: ({ id, ...patch }) => {
        const hasMediaChanges =
          Boolean(patch.imagesFiles?.length) ||
          Boolean(patch.images?.length) ||
          Boolean(patch.removedImageIds?.length);

        return {
          url: `/properties/${id}`,
          method: "PATCH",
          body: hasMediaChanges ? buildPropertyFormData(patch) : patch,
        };
      },
      invalidatesTags: (_result, _error, { id }) => [
        { type: "Property", id },
        { type: "Property", id: "LIST" },
        "Dashboard",
      ],
    }),

    deleteProperty: builder.mutation<void, number>({
      query: (id) => ({
        url: `/properties/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: (_result, _error, id) => [
        { type: "Property", id },
        { type: "Property", id: "LIST" },
        "Dashboard",
      ],
    }),
  }),
});

export const {
  useGetPropertiesQuery,
  useGetPropertyByIdQuery,
  useCreatePropertyMutation,
  useUpdatePropertyMutation,
  useDeletePropertyMutation,
} = propertiesApiSlice;
