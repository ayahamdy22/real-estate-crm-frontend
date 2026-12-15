import { apiSlice } from "./apiSlice";
import { type Property } from "./propertiesApiSlice";

export type MatchStatus =
  | "SUGGESTED"
  | "CONTACTED"
  | "INTERESTED"
  | "REJECTED"
  | "CONVERTED";

export type LeadPropertyInteractionType =
  | "SHARED"
  | "VIEWED"
  | "INTERESTED"
  | "NOT_INTERESTED"
  | "VIEWING_SCHEDULED"
  | "VIEWING_COMPLETED"
  | "REJECTED"
  | "RESERVED";

export interface PropertyMatch {
  id: number;
  leadId: number;
  propertyId: number;
  score?: number | string | null;
  status: MatchStatus;
  reason?: string | null;
  property?: Property;
  createdAt?: string;
  updatedAt?: string;
}

export interface RunMatchingResponse {
  status: string;
  leadId: number;
  matchesCount: number;
  data: PropertyMatch[];
}

export interface MatchesListResponse {
  status: string;
  results: number;
  data: PropertyMatch[];
}

export interface UpdateMatchStatusRequest {
  matchId: number;
  leadId?: number;
  status: MatchStatus;
}

export interface CreatePropertyInteractionRequest {
  leadId: number;
  propertyId: number;
  type: LeadPropertyInteractionType;
  notes?: string;
}

export interface PropertyInteraction {
  id: number;
  companyId: number;
  leadId: number;
  propertyId: number;
  userId?: number | null;
  type: LeadPropertyInteractionType;
  notes?: string | null;
  property?: Property;
  user?: {
    id: number;
    name: string;
  } | null;
  createdAt: string;
}

export interface PropertyMatchedLeadItem {
  matchId: number | null;
  matchStatus: MatchStatus | null;
  score: number;
  isExactMatch: boolean;
  reasons: string[];
  lead: {
    id: number;
    name: string;
    phone: string;
    status: string;
    budgetMin?: number | string | null;
    budgetMax?: number | string | null;
    propertyType?: string | null;
    bedroomsMin?: number | null;
    bedroomsMax?: number | null;
    preferredAreas?: { area?: { id: number; name: string } }[];
    owner?: { id: number; name: string } | null;
  };
}

export interface PropertyMatchingLeadsResponse {
  status: string;
  propertyId: number;
  matchesCount: number;
  nearestCount: number;
  data: PropertyMatchedLeadItem[];
}

export const matchingApiSlice = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    runLeadMatching: builder.mutation<RunMatchingResponse, number>({
      query: (leadId) => ({
        url: `/matching/leads/${leadId}/run`,
        method: "POST",
      }),
      invalidatesTags: (_result, _error, leadId) => [
        { type: "Lead", id: leadId },
        "Dashboard",
      ],
    }),

    getLeadMatches: builder.query<MatchesListResponse, number>({
      query: (leadId) => ({
        url: `/matching/leads/${leadId}`,
        method: "GET",
      }),
      providesTags: (result, _error, leadId) =>
        result?.data
          ? [
              ...result.data.map(({ id }) => ({
                type: "Lead" as const,
                id: `${leadId}-match-${id}`,
              })),
              { type: "Lead", id: leadId },
            ]
          : [{ type: "Lead", id: leadId }],
    }),

    updateMatchStatus: builder.mutation<
      PropertyMatch,
      UpdateMatchStatusRequest
    >({
      query: ({ matchId, status }) => ({
        url: `/matching/${matchId}/status`,
        method: "PATCH",
        body: { status },
      }),
      invalidatesTags: (_result, _error, { leadId }) => [
        ...(leadId ? [{ type: "Lead" as const, id: leadId }] : []),
        { type: "Lead", id: "LIST" },
        "Dashboard",
      ],
    }),

    recordPropertyInteraction: builder.mutation<
      PropertyInteraction,
      CreatePropertyInteractionRequest
    >({
      query: (body) => ({
        url: "/matching/interactions",
        method: "POST",
        body,
      }),
      invalidatesTags: (_result, _error, { leadId, propertyId }) => [
        { type: "Lead", id: leadId },
        { type: "Lead", id: "LIST" },
        { type: "Property", id: propertyId },
        { type: "Property", id: "LIST" },
        "Dashboard",
      ],
    }),

    getLeadPropertyInteractions: builder.query<PropertyInteraction[], number>({
      query: (leadId) => ({
        url: `/matching/interactions/leads/${leadId}`,
        method: "GET",
      }),
      providesTags: (_result, _error, leadId) => [{ type: "Lead", id: leadId }],
    }),

    releasePropertyReservation: builder.mutation<
      { status: string; property: Property },
      { propertyId: number; notes?: string }
    >({
      query: ({ propertyId, notes }) => ({
        url: `/matching/properties/${propertyId}/release-reservation`,
        method: "POST",
        body: notes ? { notes } : undefined,
      }),
      invalidatesTags: (_result, _error, { propertyId }) => [
        { type: "Property", id: propertyId },
        { type: "Property", id: "LIST" },
        { type: "Lead", id: "LIST" },
        "Dashboard",
      ],
    }),

    // GET /matching/properties/:propertyId/leads
    getMatchingLeadsForProperty: builder.query<
      PropertyMatchingLeadsResponse,
      number
    >({
      query: (propertyId) => `/matching/properties/${propertyId}/leads`,
      providesTags: (_result, _error, propertyId) => [
        { type: "Property", id: propertyId },
        { type: "Lead", id: "LIST" },
      ],
    }),
  }),
});

export const {
  useRunLeadMatchingMutation,
  useGetLeadMatchesQuery,
  useUpdateMatchStatusMutation,
  useRecordPropertyInteractionMutation,
  useGetLeadPropertyInteractionsQuery,
  useReleasePropertyReservationMutation,
  useGetMatchingLeadsForPropertyQuery,
} = matchingApiSlice;
