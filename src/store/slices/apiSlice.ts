import {
  createApi,
  fetchBaseQuery,
  type BaseQueryFn,
  type FetchArgs,
  type FetchBaseQueryError,
} from '@reduxjs/toolkit/query/react';
import { logout } from './authSlice';
import { showNotification } from './uiSlice';

// 1. Base query configuration with automatic JWT injection
const rawBaseQuery = fetchBaseQuery({
  baseUrl: import.meta.env.VITE_API_BASE_URL,
  prepareHeaders: (headers, { getState }) => {
    const state = getState() as { auth?: { token?: string | null } };
    const token = state.auth?.token;

    if (token) {
      headers.set('Authorization', `Bearer ${token}`);
    }
    headers.set('Accept', 'application/json');
    return headers;
  },
});

// 2. Central response interceptor to handle expired/invalid tokens (401)
const baseQueryWithInterceptor: BaseQueryFn<
  string | FetchArgs,
  unknown,
  FetchBaseQueryError
> = async (args, api, extraOptions) => {
  const result = await rawBaseQuery(args, api, extraOptions);

  if (result.error && result.error.status === 401) {
    const requestUrl = typeof args === 'string' ? args : args.url;
    const isAuthEndpoint =
      requestUrl.includes('/auth/login') || requestUrl.includes('/auth/register');

    if (!isAuthEndpoint) {
      api.dispatch(logout());
      api.dispatch(
        showNotification({
          message: 'Your session has expired. Please log in again.',
          type: 'error',
        })
      );
    }
  }

  return result;
};

// 3. Root API slice (Modular injection point for feature APIs)
export const apiSlice = createApi({
  reducerPath: 'api',
  baseQuery: baseQueryWithInterceptor,
 tagTypes: [
    'User',
    'Property',
    'Lead',
    'Subscription',
    'Dashboard',
    'Company',
    'FollowUp',
    'Interaction',
    'LeadSource',
    'Area',
  ],
  endpoints: () => ({}),
});