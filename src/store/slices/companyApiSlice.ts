import { apiSlice } from './apiSlice';

export interface CompanyProfile {
  id: number;
  name: string;
  email: string;
  phone?: string | null;
  website?: string | null;
  isActive: boolean;
  createdAt: string;
  _count?: {
    users: number;
    leads: number;
    properties: number;
  };
}

export interface UpdateCompanyRequest {
  name?: string;
  email?: string;
  phone?: string;
  website?: string;
}

export interface UpdatedCompanyResponse {
  id: number;
  name: string;
  email: string;
  phone?: string | null;
  website?: string | null;
  updatedAt: string;
}

export const companyApiSlice = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getCompanyProfile: builder.query<CompanyProfile, void>({
      query: () => '/company/profile',
      providesTags: ['Company'],
    }),

    updateCompanyProfile: builder.mutation<
      UpdatedCompanyResponse,
      UpdateCompanyRequest
    >({
      query: (body) => ({
        url: '/company/profile',
        method: 'PATCH',
        body,
      }),
      invalidatesTags: ['Company'],
    }),
  }),
});

export const {
  useGetCompanyProfileQuery,
  useUpdateCompanyProfileMutation,
} = companyApiSlice;