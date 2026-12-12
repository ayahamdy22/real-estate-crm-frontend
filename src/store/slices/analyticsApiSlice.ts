import { apiSlice } from './apiSlice';
import { type UserRole } from './authSlice';
import { type PropertyStatus } from './propertiesApiSlice';

export interface DashboardKpis {
  totalLeads: number;
  wonDeals: number;
  conversionRate: number;
  totalProperties: number;
  overdueFollowUps: number;
  todayFollowUps: number;
}

export interface LeadBySourceStat {
  sourceId: number | null;
  sourceName: string;
  count: number;
}

export interface RecentInteractionItem {
  id: number;
  type: string;
  content: string;
  createdAt: string;
  lead: {
    id: number;
    name: string;
  };
  user: {
    id: number;
    name: string;
  };
}

export interface DashboardOverviewResponse {
  status: string;
  scope: 'PERSONAL' | 'COMPANY';
  kpis: DashboardKpis;
  leadsPipeline: Record<string, number>;
  propertiesBreakdown: Record<PropertyStatus, number>;
  leadsBySource: LeadBySourceStat[];
  recentInteractions: RecentInteractionItem[];
}

export interface SalesLeaderboardItem {
  userId: number;
  name: string;
  email: string;
  role: UserRole;
  totalLeads: number;
  wonDeals: number;
  conversionRate: number;
  totalInteractions: number;
}

export interface SalesPerformanceResponse {
  status: string;
  results: number;
  data: SalesLeaderboardItem[];
}

export const analyticsApiSlice = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    // GET /analytics/overview
    getDashboardOverview: builder.query<DashboardOverviewResponse, void>({
      query: () => '/analytics/overview',
      providesTags: ['Dashboard'],
    }),

    // GET /analytics/sales-performance
    getSalesPerformance: builder.query<SalesPerformanceResponse, void>({
      query: () => '/analytics/sales-performance',
      providesTags: ['Dashboard', 'User'],
    }),
  }),
});

export const {
  useGetDashboardOverviewQuery,
  useGetSalesPerformanceQuery,
} = analyticsApiSlice;