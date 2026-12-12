import { apiSlice } from './apiSlice';
import { setCredentials, type User } from './authSlice';

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  companyName: string;
  companyEmail: string;
  userName: string;
  userEmail: string;
  password: string;
}

export interface AuthResponse {
  user: User;
  access_token?: string;
  token?: string;
}

export const authApiSlice = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    login: builder.mutation<AuthResponse, LoginRequest>({
      query: (credentials) => ({
        url: '/auth/login',
        method: 'POST',
        body: credentials,
      }),
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          const token = data.access_token || data.token;
          if (token && data.user) {
            dispatch(setCredentials({ user: data.user, token }));
          }
        } catch {
          // Handled by UI components or central error interceptor
        }
      },
    }),

    register: builder.mutation<AuthResponse, RegisterRequest>({
      query: (registrationData) => ({
        url: '/auth/register',
        method: 'POST',
        body: registrationData,
      }),
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          const token = data.access_token || data.token;
          if (token && data.user) {
            dispatch(setCredentials({ user: data.user, token }));
          }
        } catch {
          // Handled by UI components or central error interceptor
        }
      },
    }),
  }),
});

export const { useLoginMutation, useRegisterMutation } = authApiSlice;