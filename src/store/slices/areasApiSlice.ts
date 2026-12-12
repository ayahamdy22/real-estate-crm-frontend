import { apiSlice } from './apiSlice';

export interface Area {
  id: number;
  companyId: number;
  name: string;
  city?: string | null;
  country?: string | null;
  isActive: boolean;
  createdAt?: string;
  _count?: {
    propertyLocations: number;
    leadPreferences: number;
  };
}

export interface PaginatedAreasResponse {
  status: string;
  results: number;
  total: number;
  page: number;
  totalPages: number;
  data: Area[];
}

export interface CreateAreaRequest {
  name: string;
  city?: string;
  country?: string;
  isActive?: boolean;
}

export interface UpdateAreaRequest {
  id: number;
  name?: string;
  city?: string;
  country?: string;
  isActive?: boolean;
}

export interface AreaFilterParams {
  name?: string;
  city?: string;
  country?: string;
  isActive?: boolean;
  sort?: string;
  page?: number;
  limit?: number;
}

export interface DeleteAreaResponse {
  status: string;
  message: string;
}

export const areasApiSlice = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getAreas: builder.query<PaginatedAreasResponse, AreaFilterParams | void>({
      query: (params) => ({
        url: '/areas',
        method: 'GET',
        params: params || undefined,
      }),
      providesTags: (result) =>
        result?.data
          ? [
              ...result.data.map(({ id }) => ({ type: 'Area' as const, id })),
              { type: 'Area', id: 'LIST' },
            ]
          : [{ type: 'Area', id: 'LIST' }],
    }),

    getAreaById: builder.query<Area, number>({
      query: (id) => `/areas/${id}`,
      providesTags: (_result, _error, id) => [{ type: 'Area', id }],
    }),

    createArea: builder.mutation<Area, CreateAreaRequest>({
      query: (body) => ({
        url: '/areas',
        method: 'POST',
        body,
      }),
      invalidatesTags: [{ type: 'Area', id: 'LIST' }],
    }),

    updateArea: builder.mutation<Area, UpdateAreaRequest>({
      query: ({ id, ...body }) => ({
        url: `/areas/${id}`,
        method: 'PATCH',
        body,
      }),
      invalidatesTags: (_result, _error, { id }) => [
        { type: 'Area', id },
        { type: 'Area', id: 'LIST' },
      ],
    }),

    deleteArea: builder.mutation<DeleteAreaResponse, number>({
      query: (id) => ({
        url: `/areas/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: (_result, _error, id) => [
        { type: 'Area', id },
        { type: 'Area', id: 'LIST' },
      ],
    }),
  }),
});

export const {
  useGetAreasQuery,
  useGetAreaByIdQuery,
  useCreateAreaMutation,
  useUpdateAreaMutation,
  useDeleteAreaMutation,
} = areasApiSlice;