import { apiSlice } from './apiSlice';

export type InteractionType =
  | 'CALL'
  | 'WHATSAPP'
  | 'EMAIL'
  | 'MEETING'
  | 'SITE_VISIT'
  | 'NOTE';

export interface Interaction {
  id: number;
  companyId: number;
  leadId: number;
  userId: number;
  type: InteractionType;
  content: string;
  createdAt: string;
  user?: {
    id: number;
    name: string;
    role?: string;
  };
}

export interface CreateInteractionRequest {
  leadId: number;
  type: InteractionType;
  content: string;
  nextFollowUpAt?: string;
}

export const interactionsApiSlice = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getInteractionsByLead: builder.query<Interaction[], number>({
      query: (leadId) => `/interactions/lead/${leadId}`,
      providesTags: (_result, _error, leadId) => [
        { type: 'Interaction', id: `LEAD_${leadId}` },
      ],
    }),

    createInteraction: builder.mutation<Interaction, CreateInteractionRequest>({
      query: (body) => ({
        url: '/interactions',
        method: 'POST',
        body,
      }),
      invalidatesTags: (_result, _error, { leadId, nextFollowUpAt }) => [
        { type: 'Interaction', id: `LEAD_${leadId}` },
        { type: 'Lead', id: leadId },
        { type: 'Lead', id: 'LIST' },
        ...(nextFollowUpAt ? [{ type: 'FollowUp' as const, id: 'LIST' }] : []),
      ],
    }),
  }),
});

export const {
  useGetInteractionsByLeadQuery,
  useCreateInteractionMutation,
} = interactionsApiSlice;