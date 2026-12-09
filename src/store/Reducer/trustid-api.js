import { createApi } from '@reduxjs/toolkit/query/react';

import { mapTrustIdStatusPayload } from 'src/sections/trust-id/trust-id-utils';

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
  tagTypes: ['NurseTrustId', 'AdminTrustId'],

  endpoints: (builder) => ({
    /** GET /web/nurse/trust-id/status */
    getNurseTrustIdStatus: builder.query({
      query: () => ({
        url: API_ROUTES.NURSE_TRUST_ID_STATUS,
        method: 'GET',
      }),
      transformResponse: (response) => mapTrustIdStatusPayload(response),
      providesTags: [{ type: 'NurseTrustId', id: 'STATUS' }],
    }),

    /** POST /web/nurse/trust-id/check — emails a paid TrustID link (no body). */
    startNurseTrustIdCheck: builder.mutation({
      query: () => ({
        url: API_ROUTES.NURSE_TRUST_ID_CHECK,
        method: 'POST',
      }),
      invalidatesTags: [{ type: 'NurseTrustId', id: 'STATUS' }],
    }),

    /** GET /admin/trust-id/users/:userId */
    getAdminTrustIdUser: builder.query({
      query: (userId) => ({
        url: API_ROUTES.ADMIN_TRUST_ID_USER(userId),
        method: 'GET',
      }),
      transformResponse: (response) => mapTrustIdStatusPayload(response),
      providesTags: (_result, _error, userId) => [{ type: 'AdminTrustId', id: String(userId) }],
    }),

    /** POST /admin/trust-id/users/:userId/check */
    sendAdminTrustIdCheck: builder.mutation({
      query: (userId) => ({
        url: API_ROUTES.ADMIN_TRUST_ID_USER_CHECK(userId),
        method: 'POST',
      }),
      invalidatesTags: (_result, _error, userId) => [{ type: 'AdminTrustId', id: String(userId) }],
    }),

    /** POST /admin/trust-id/users/:userId/manual → `{ verification, trustId }` */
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

              // Manual response only returns the new `verification` — merge, don't wipe checks.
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
          // refetch via invalidatesTags
        }
      },
      invalidatesTags: (_result, _error, arg) => [{ type: 'AdminTrustId', id: String(arg.userId) }],
    }),

    /** POST /admin/trust-id/checks/:id/refresh */
    refreshAdminTrustIdCheck: builder.mutation({
      query: ({ id, userId }) => ({
        url: API_ROUTES.ADMIN_TRUST_ID_CHECK_REFRESH(id),
        method: 'POST',
      }),
      invalidatesTags: (_result, _error, arg) =>
        arg?.userId ? [{ type: 'AdminTrustId', id: String(arg.userId) }] : [{ type: 'AdminTrustId' }],
    }),

    /** POST /admin/trust-id/checks/:id/cancel */
    cancelAdminTrustIdCheck: builder.mutation({
      query: ({ id, userId }) => ({
        url: API_ROUTES.ADMIN_TRUST_ID_CHECK_CANCEL(id),
        method: 'POST',
      }),
      invalidatesTags: (_result, _error, arg) =>
        arg?.userId ? [{ type: 'AdminTrustId', id: String(arg.userId) }] : [{ type: 'AdminTrustId' }],
    }),

    /** GET /admin/trust-id/checks/:id/report — PDF blob */
    downloadAdminTrustIdReport: builder.mutation({
      query: (id) => ({
        url: API_ROUTES.ADMIN_TRUST_ID_CHECK_REPORT(id),
        method: 'GET',
        responseHandler: fileResponseHandler,
        cache: 'no-store',
      }),
    }),

    /** POST /admin/trust-id/checks/:id/dbs */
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
  useGetAdminTrustIdUserQuery,
  useSendAdminTrustIdCheckMutation,
  useRecordAdminTrustIdManualMutation,
  useRefreshAdminTrustIdCheckMutation,
  useCancelAdminTrustIdCheckMutation,
  useDownloadAdminTrustIdReportMutation,
  useSubmitAdminTrustIdDbsMutation,
} = trustIdApi;
