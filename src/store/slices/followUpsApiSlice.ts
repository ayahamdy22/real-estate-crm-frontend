import { apiSlice } from "./apiSlice";

export type FollowUpStatus = "PENDING" | "COMPLETED" | "CANCELLED" | "OVERDUE";

export interface FollowUp {
  id: number;
  companyId: number;
  leadId: number;
  userId: number;
  dueAt: string;
  notes?: string | null;
  status: FollowUpStatus;
  completedAt?: string | null;
  createdAt: string;
  lead?: {
    id: number;
    name: string;
    phone: string;
    status?: string;
  };
  user?: {
    id: number;
    name: string;
  };
}

export interface FollowUpStats {
  overdue: number;
  dueToday: number;
  pending: number;
  completed: number;
}

export interface PaginatedFollowUpsResponse {
  status: string;
  results: number;
  total: number;
  page: number;
  totalPages: number;
  data: FollowUp[];
}

export interface CreateFollowUpRequest {
  leadId: number;
  dueAt: string;
  notes?: string;
}

export interface UpdateFollowUpRequest {
  id: number;
  dueAt?: string;
  notes?: string;
}

export interface UpdateFollowUpStatusRequest {
  id: number;
  status: FollowUpStatus;
  notes?: string;
}

export interface FollowUpFilterParams {
  status?: FollowUpStatus;
  dueToday?: boolean;
  leadId?: number;
  notes?: string;
  sort?: string;
  page?: number;
  limit?: number;
}

export const followUpsApiSlice = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getFollowUps: builder.query<
      PaginatedFollowUpsResponse,
      FollowUpFilterParams | void
    >({
      query: (params) => ({
        url: "/follow-ups",
        method: "GET",
        params: params || undefined,
      }),
      providesTags: (result) =>
        result?.data
          ? [
              ...result.data.map(({ id }) => ({
                type: "FollowUp" as const,
                id,
              })),
              { type: "FollowUp", id: "LIST" },
            ]
          : [{ type: "FollowUp", id: "LIST" }],
    }),

    getFollowUpStats: builder.query<FollowUpStats, void>({
      query: () => ({
        url: "/follow-ups/stats",
        method: "GET",
      }),
      providesTags: [{ type: "FollowUp", id: "LIST" }],
    }),

    createFollowUp: builder.mutation<FollowUp, CreateFollowUpRequest>({
      query: (body) => ({
        url: "/follow-ups",
        method: "POST",
        body: {
          ...body,
          dueAt: new Date(body.dueAt).toISOString(),
        },
      }),
      invalidatesTags: (_result, _error, { leadId }) => [
        { type: "FollowUp", id: "LIST" },
        { type: "Lead", id: leadId },
        { type: "Lead", id: "LIST" },
        "Dashboard",
      ],
    }),

    updateFollowUp: builder.mutation<FollowUp, UpdateFollowUpRequest>({
      query: ({ id, ...body }) => ({
        url: `/follow-ups/${id}`,
        method: "PATCH",
        body: {
          ...body,
          ...(body.dueAt ? { dueAt: new Date(body.dueAt).toISOString() } : {}),
        },
      }),
      invalidatesTags: (result, _error, { id }) => [
        { type: "FollowUp", id },
        { type: "FollowUp", id: "LIST" },
        ...(result?.leadId
          ? [{ type: "Lead" as const, id: result.leadId }]
          : []),
        { type: "Lead", id: "LIST" },
        "Dashboard",
      ],
    }),

    updateFollowUpStatus: builder.mutation<
      FollowUp,
      UpdateFollowUpStatusRequest
    >({
      query: ({ id, ...body }) => ({
        url: `/follow-ups/${id}/status`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: (result, _error, { id }) => [
        { type: "FollowUp", id },
        { type: "FollowUp", id: "LIST" },
        ...(result?.leadId
          ? [{ type: "Lead" as const, id: result.leadId }]
          : []),
        { type: "Lead", id: "LIST" },
        "Dashboard",
      ],
    }),
  }),
});

export const {
  useGetFollowUpsQuery,
  useGetFollowUpStatsQuery,
  useCreateFollowUpMutation,
  useUpdateFollowUpMutation,
  useUpdateFollowUpStatusMutation,
} = followUpsApiSlice;
