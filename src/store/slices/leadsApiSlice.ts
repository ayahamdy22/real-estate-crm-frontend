import { apiSlice } from "./apiSlice";
import { type PropertyType } from "./propertiesApiSlice";

export type LeadStatus =
  | "INQUIRY"
  | "QUALIFIED"
  | "SERIOUS"
  | "VIEWING"
  | "NEGOTIATION"
  | "WON"
  | "LOST"
  | "ARCHIVED";

export interface LeadOwner {
  id: number;
  name: string;
  email: string;
  phone?: string;
  role?: string;
}

export interface LeadSourceEntity {
  id: number;
  name: string;
}

export interface LeadPreferredArea {
  areaId: number;
  area: {
    id: number;
    name: string;
    city?: string;
  };
}

export interface LeadInteraction {
  id: number;
  type: string;
  content: string;
  userId: number;
  createdAt: string;
}

export interface LeadFollowUp {
  id: number;
  dueAt: string;
  status: string;
  notes?: string;
  completedAt?: string;
  createdAt: string;
}

export interface Lead {
  id: number;
  name: string;
  email?: string | null;
  phone: string;
  status: LeadStatus;
  sourceId?: number | null;
  source?: LeadSourceEntity | null;
  budgetMin?: number | null;
  budgetMax?: number | null;
  propertyType?: PropertyType | null;
  bedroomsMin?: number | null;
  notes?: string | null;
  ownerId?: number | null;
  owner?: LeadOwner | null;
  preferredAreas?: LeadPreferredArea[];
  interactions?: LeadInteraction[];
  followUps?: LeadFollowUp[];
  companyId?: number;
  createdBy?: number | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface PaginatedLeadsResponse {
  status: string;
  results: number;
  total: number;
  page: number;
  totalPages: number;
  data: Lead[];
}

export interface CreateLeadRequest {
  name: string;
  email?: string;
  phone: string;
  status?: LeadStatus;
  sourceId?: number;
  budgetMin?: number;
  budgetMax?: number;
  preferredAreaIds?: number[];
  propertyType?: PropertyType;
  bedroomsMin?: number;
  notes?: string;
  ownerId?: number;
}

export type UpdateLeadRequest = Partial<CreateLeadRequest> & {
  id: number;
};

export interface AssignLeadRequest {
  leadId: number;
  ownerId: number;
}

export interface LeadFilterParams {
  name?: string;
  phone?: string;
  email?: string;
  status?: LeadStatus;
  sourceId?: number;
  ownerId?: number;
  sort?: string;
  page?: number;
  limit?: number;
  search?: string;
}

export const leadsApiSlice = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getLeads: builder.query<PaginatedLeadsResponse, LeadFilterParams | void>({
      query: (params) => ({
        url: "/leads",
        method: "GET",
        params: params || undefined,
      }),
      providesTags: (result) =>
        result?.data
          ? [
              ...result.data.map(({ id }) => ({ type: "Lead" as const, id })),
              { type: "Lead", id: "LIST" },
            ]
          : [{ type: "Lead", id: "LIST" }],
    }),

    getLeadById: builder.query<Lead, number>({
      query: (id) => `/leads/${id}`,
      providesTags: (_result, _error, id) => [{ type: "Lead", id }],
    }),

    createLead: builder.mutation<Lead, CreateLeadRequest>({
      query: (newLead) => ({
        url: "/leads",
        method: "POST",
        body: newLead,
      }),
      invalidatesTags: [{ type: "Lead", id: "LIST" }, "Dashboard"],
    }),

    updateLead: builder.mutation<Lead, UpdateLeadRequest>({
      query: ({ id, ...patch }) => ({
        url: `/leads/${id}`,
        method: "PATCH",
        body: patch,
      }),
      invalidatesTags: (_result, _error, { id }) => [
        { type: "Lead", id },
        { type: "Lead", id: "LIST" },
        "Dashboard",
      ],
    }),

    assignLead: builder.mutation<Lead, AssignLeadRequest>({
      query: ({ leadId, ownerId }) => ({
        url: `/leads/${leadId}/assign`,
        method: "PATCH",
        body: { ownerId },
      }),
      invalidatesTags: (_result, _error, { leadId }) => [
        { type: "Lead", id: leadId },
        { type: "Lead", id: "LIST" },
      ],
    }),

    deleteLead: builder.mutation<void, number>({
      query: (id) => ({
        url: `/leads/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: (_result, _error, id) => [
        { type: "Lead", id },
        { type: "Lead", id: "LIST" },
        "Dashboard",
      ],
    }),
  }),
});

export const {
  useGetLeadsQuery,
  useGetLeadByIdQuery,
  useCreateLeadMutation,
  useUpdateLeadMutation,
  useAssignLeadMutation,
  useDeleteLeadMutation,
} = leadsApiSlice;
