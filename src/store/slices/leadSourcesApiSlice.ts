import { apiSlice } from './apiSlice';

export interface LeadSource {
  id: number;
  companyId: number;
  name: string;
  isActive: boolean;
  createdAt?: string;
  _count?: {
    leads: number;
  };
}

export interface PaginatedLeadSourcesResponse {
  status: string;
  results: number;
  total: number;
  page: number;
  totalPages: number;
  data: LeadSource[];
}

export interface CreateLeadSourceRequest {
  name: string;
  isActive?: boolean;
}

export interface UpdateLeadSourceRequest {
  id: number;
  name?: string;
  isActive?: boolean;
}

export interface LeadSourceFilterParams {
  name?: string;
  isActive?: boolean;
  sort?: string;
  page?: number;
  limit?: number;
}

export interface DeleteLeadSourceResponse {
  status: string;
  message: string;
}

export const leadSourcesApiSlice = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getLeadSources: builder.query<
      PaginatedLeadSourcesResponse,
      LeadSourceFilterParams | void
    >({
      query: (params) => ({
        url: '/lead-sources',
        method: 'GET',
        params: params || undefined,
      }),
      providesTags: (result) =>
        result?.data
          ? [
              ...result.data.map(({ id }) => ({
                type: 'LeadSource' as const,
                id,
              })),
              { type: 'LeadSource', id: 'LIST' },
            ]
          : [{ type: 'LeadSource', id: 'LIST' }],
    }),

    getLeadSourceById: builder.query<LeadSource, number>({
      query: (id) => `/lead-sources/${id}`,
      providesTags: (_result, _error, id) => [{ type: 'LeadSource', id }],
    }),

    createLeadSource: builder.mutation<LeadSource, CreateLeadSourceRequest>({
      query: (body) => ({
        url: '/lead-sources',
        method: 'POST',
        body,
      }),
      invalidatesTags: [{ type: 'LeadSource', id: 'LIST' }],
    }),

    updateLeadSource: builder.mutation<LeadSource, UpdateLeadSourceRequest>({
      query: ({ id, ...body }) => ({
        url: `/lead-sources/${id}`,
        method: 'PATCH',
        body,
      }),
      invalidatesTags: (_result, _error, { id }) => [
        { type: 'LeadSource', id },
        { type: 'LeadSource', id: 'LIST' },
      ],
    }),

    deleteLeadSource: builder.mutation<DeleteLeadSourceResponse, number>({
      query: (id) => ({
        url: `/lead-sources/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: (_result, _error, id) => [
        { type: 'LeadSource', id },
        { type: 'LeadSource', id: 'LIST' },
      ],
    }),
  }),
});

export const {
  useGetLeadSourcesQuery,
  useGetLeadSourceByIdQuery,
  useCreateLeadSourceMutation,
  useUpdateLeadSourceMutation,
  useDeleteLeadSourceMutation,
} = leadSourcesApiSlice;