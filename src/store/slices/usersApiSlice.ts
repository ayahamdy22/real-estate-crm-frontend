import { apiSlice } from "./apiSlice";
import { updateUserProfile, type UserRole } from "./authSlice";

export type UserStatus = "ACTIVE" | "INACTIVE" | "SUSPENDED";

export interface TeamMember {
  id: number;
  companyId: number;
  name: string;
  email: string;
  phone?: string | null;
  role: UserRole;
  status: UserStatus;
  lastLoginAt?: string | null;
  createdAt?: string;
  _count?: {
    ownedLeads?: number;
    followUps?: number;
  };
}

export interface PaginatedUsersResponse {
  status: string;
  results: number;
  total: number;
  page: number;
  totalPages: number;
  data: TeamMember[];
}

export interface UsersFilterParams {
  name?: string;
  email?: string;
  phone?: string;
  role?: UserRole;
  status?: UserStatus;
  sort?: string;
  page?: number;
  limit?: number;
}

export interface CreateUserRequest {
  name: string;
  email: string;
  password: string;
  phone?: string;
  role: UserRole;
}

export interface UpdateUserRequest {
  id: number;
  name?: string;
  phone?: string;
  role?: UserRole;
  status?: UserStatus;
}

export interface UpdateMyProfileRequest {
  name?: string;
  phone?: string;
}

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
}

export const usersApiSlice = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getUsers: builder.query<PaginatedUsersResponse, UsersFilterParams | void>({
      query: (params) => ({
        url: "/users",
        method: "GET",
        params: params || undefined,
      }),
      providesTags: (result) =>
        result?.data
          ? [
              ...result.data.map(({ id }) => ({ type: "User" as const, id })),
              { type: "User", id: "LIST" },
            ]
          : [{ type: "User", id: "LIST" }],
    }),

    getMyProfile: builder.query<TeamMember, void>({
      query: () => "/users/me",
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          if (data?.name) {
            dispatch(updateUserProfile({ name: data.name, role: data.role }));
          }
        } catch {
          // Handled by UI
        }
      },
      providesTags: [{ type: "User", id: "ME" }],
    }),

    updateMyProfile: builder.mutation<TeamMember, UpdateMyProfileRequest>({
      query: (body) => ({
        url: "/users/me",
        method: "PATCH",
        body,
      }),
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          if (data?.name) {
            dispatch(updateUserProfile({ name: data.name }));
          }
        } catch {
          // Handled in ProfileSettingsTab
        }
      },
      invalidatesTags: [
        { type: "User", id: "ME" },
        { type: "User", id: "LIST" },
      ],
    }),

    changeMyPassword: builder.mutation<
      { status: string; message: string },
      ChangePasswordRequest
    >({
      query: (body) => ({
        url: "/users/me/password",
        method: "PATCH",
        body,
      }),
    }),

    createUser: builder.mutation<TeamMember, CreateUserRequest>({
      query: (body) => ({
        url: "/users",
        method: "POST",
        body,
      }),
      invalidatesTags: [{ type: "User", id: "LIST" }],
    }),

    updateUser: builder.mutation<TeamMember, UpdateUserRequest>({
      query: ({ id, ...body }) => ({
        url: `/users/${id}`,
        method: "PATCH",
        body,
      }),
      async onQueryStarted({ id }, { dispatch, getState, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          const currentUserId = (
            getState() as { auth?: { user?: { id?: number } } }
          )?.auth?.user?.id;

          if (currentUserId === id && data) {
            dispatch(
              updateUserProfile({
                name: data.name,
                role: data.role,
              }),
            );
          }
        } catch {
          // Handled by UI
        }
      },
      invalidatesTags: (_result, _error, { id }) => [
        { type: "User", id },
        { type: "User", id: "LIST" },
        { type: "User", id: "ME" },
      ],
    }),

    deleteUser: builder.mutation<{ status: string; message: string }, number>({
      query: (id) => ({
        url: `/users/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: (_result, _error, id) => [
        { type: "User", id },
        { type: "User", id: "LIST" },
      ],
    }),
  }),
});

export const {
  useGetUsersQuery,
  useGetMyProfileQuery,
  useUpdateMyProfileMutation,
  useChangeMyPasswordMutation,
  useCreateUserMutation,
  useUpdateUserMutation,
  useDeleteUserMutation,
} = usersApiSlice;
