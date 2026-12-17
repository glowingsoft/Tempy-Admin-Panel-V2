import { createApi } from '@reduxjs/toolkit/query/react';

import {
  mapTrustIdFeePayload,
  mapTrustIdStatusPayload,
} from 'src/sections/trust-id/trust-id-utils';

import { API_ROUTES } from '../apiRoutes';
import { createCustomFetchBaseQuery } from '../baseQuery';
import { fileResponseHandler } from '../file-response';

export const trustIdApi = createApi({
  reducerPath: 'trustIdApi',
  baseQuery: createCustomFetchBaseQuery(),
  keepUnusedDataFor: 60,
  refetchOnMountOrArgChange: false,
  refetchOnFocus: false,
  refetchOnReconnect: false,
  tagTypes: ['NurseTrustId', 'AdminTrustId', 'AdminTrustIdFee'],

  endpoints: (builder) => ({
    getNurseTrustIdStatus: builder.query({
      query: () => ({
        url: API_ROUTES.NURSE_TRUST_ID_STATUS,
        method: 'GET',
      }),
      transformResponse: (response) => mapTrustIdStatusPayload(response),
      providesTags: [{ type: 'NurseTrustId', id: 'STATUS' }],
    }),

    startNurseTrustIdCheck: builder.mutation({
      query: () => ({
        url: API_ROUTES.NURSE_TRUST_ID_CHECK,
        method: 'POST',
      }),
      transformResponse: (response) => mapTrustIdStatusPayload(response),
      invalidatesTags: [{ type: 'NurseTrustId', id: 'STATUS' }],
    }),

    cancelNurseTrustIdCheck: builder.mutation({
      query: () => ({
        url: API_ROUTES.NURSE_TRUST_ID_CHECK_CANCEL,
        method: 'POST',
      }),
      transformResponse: (response) => mapTrustIdStatusPayload(response),
      invalidatesTags: [{ type: 'NurseTrustId', id: 'STATUS' }],
    }),

    submitNurseTrustIdManual: builder.mutation({
      query: (body) => ({
        url: API_ROUTES.NURSE_TRUST_ID_MANUAL,
        method: 'POST',
        body,
      }),
      transformResponse: (response) => mapTrustIdStatusPayload(response),
      invalidatesTags: [{ type: 'NurseTrustId', id: 'STATUS' }],
    }),

    getAdminTrustIdFee: builder.query({
      query: () => ({
        url: API_ROUTES.ADMIN_TRUST_ID_FEE,
        method: 'GET',
      }),
      transformResponse: (response) => mapTrustIdFeePayload(response),
      providesTags: [{ type: 'AdminTrustIdFee', id: 'FEE' }],
    }),

    updateAdminTrustIdFee: builder.mutation({
      query: (body) => ({
        url: API_ROUTES.ADMIN_TRUST_ID_FEE,
        method: 'PUT',
        body,
      }),
      transformResponse: (response) => mapTrustIdFeePayload(response),
      invalidatesTags: [{ type: 'AdminTrustIdFee', id: 'FEE' }],
    }),

    getAdminTrustIdUser: builder.query({
      query: (userId) => ({
        url: API_ROUTES.ADMIN_TRUST_ID_USER(userId),
        method: 'GET',
      }),
      transformResponse: (response) => mapTrustIdStatusPayload(response),
      providesTags: (_result, _error, userId) => [{ type: 'AdminTrustId', id: String(userId) }],
    }),

    sendAdminTrustIdCheck: builder.mutation({
      query: (userId) => ({
        url: API_ROUTES.ADMIN_TRUST_ID_USER_CHECK(userId),
        method: 'POST',
      }),
      invalidatesTags: (_result, _error, userId) => [{ type: 'AdminTrustId', id: String(userId) }],
    }),

    recordAdminTrustIdManual: builder.mutation({
      query: ({ userId, ...body }) => ({
        url: API_ROUTES.ADMIN_TRUST_ID_USER_MANUAL(userId),
        method: 'POST',
        body,
      }),
      transformResponse: (response) => mapTrustIdStatusPayload(response),
      async onQueryStarted({ userId }, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          dispatch(
            trustIdApi.util.updateQueryData('getAdminTrustIdUser', String(userId), (draft) => {
              if (data?.trustId) draft.trustId = data.trustId;
              if (data?.latestCheck) draft.latestCheck = data.latestCheck;
              if (data?.message) draft.message = data.message;

              const verification = data?.verification || data?.checks?.[0];
              if (verification?._id) {
                const id = String(verification._id);
                const list = Array.isArray(draft.checks) ? draft.checks : [];
                const idx = list.findIndex((row) => String(row._id || row.id) === id);
                if (idx >= 0) list[idx] = verification;
                else list.unshift(verification);
                draft.checks = list;
              }
            })
          );
        } catch {
          // keep previous cache
        }
      },
      invalidatesTags: (_result, _error, arg) => [{ type: 'AdminTrustId', id: String(arg.userId) }],
    }),

    reviewAdminTrustIdCheck: builder.mutation({
      query: ({ id, userId, ...body }) => ({
        url: API_ROUTES.ADMIN_TRUST_ID_CHECK_REVIEW(id),
        method: 'POST',
        body,
      }),
      transformResponse: (response) => mapTrustIdStatusPayload(response),
      invalidatesTags: (_result, _error, arg) =>
        arg?.userId ? [{ type: 'AdminTrustId', id: String(arg.userId) }] : [{ type: 'AdminTrustId' }],
    }),

    refreshAdminTrustIdCheck: builder.mutation({
      query: ({ id, userId }) => ({
        url: API_ROUTES.ADMIN_TRUST_ID_CHECK_REFRESH(id),
        method: 'POST',
      }),
      invalidatesTags: (_result, _error, arg) =>
        arg?.userId ? [{ type: 'AdminTrustId', id: String(arg.userId) }] : [{ type: 'AdminTrustId' }],
    }),

    cancelAdminTrustIdCheck: builder.mutation({
      query: ({ id, userId }) => ({
        url: API_ROUTES.ADMIN_TRUST_ID_CHECK_CANCEL(id),
        method: 'POST',
      }),
      invalidatesTags: (_result, _error, arg) =>
        arg?.userId ? [{ type: 'AdminTrustId', id: String(arg.userId) }] : [{ type: 'AdminTrustId' }],
    }),

    downloadAdminTrustIdReport: builder.mutation({
      query: (id) => ({
        url: API_ROUTES.ADMIN_TRUST_ID_CHECK_REPORT(id),
        method: 'GET',
        responseHandler: fileResponseHandler,
        cache: 'no-store',
      }),
    }),

    submitAdminTrustIdDbs: builder.mutation({
      query: ({ id, userId, ...body }) => ({
        url: API_ROUTES.ADMIN_TRUST_ID_CHECK_DBS(id),
        method: 'POST',
        body,
      }),
      invalidatesTags: (_result, _error, arg) =>
        arg?.userId ? [{ type: 'AdminTrustId', id: String(arg.userId) }] : [{ type: 'AdminTrustId' }],
    }),
  }),
});

export const {
  useGetNurseTrustIdStatusQuery,
  useStartNurseTrustIdCheckMutation,
  useCancelNurseTrustIdCheckMutation,
  useSubmitNurseTrustIdManualMutation,
  useGetAdminTrustIdFeeQuery,
  useUpdateAdminTrustIdFeeMutation,
  useGetAdminTrustIdUserQuery,
  useSendAdminTrustIdCheckMutation,
  useRecordAdminTrustIdManualMutation,
  useReviewAdminTrustIdCheckMutation,
  useRefreshAdminTrustIdCheckMutation,
  useCancelAdminTrustIdCheckMutation,
  useDownloadAdminTrustIdReportMutation,
  useSubmitAdminTrustIdDbsMutation,
} = trustIdApi;
