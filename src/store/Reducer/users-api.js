import { createApi } from '@reduxjs/toolkit/query/react';

import { API_ROUTES } from '../apiRoutes';
import { createCustomFetchBaseQuery } from '../baseQuery';
import { mapUserProfileFromApi } from 'src/sections/account/account-profile-utils';

export const usersApi = createApi({
  reducerPath: 'usersApi',
  baseQuery: createCustomFetchBaseQuery(),
  tagTypes: ['UserProfile'],

  endpoints: (builder) => ({
    /** GET /users/:id */
    getUserById: builder.query({
      query: (id) => ({
        url: API_ROUTES.USERS_BY_ID(id),
        method: 'GET',
      }),
      transformResponse: (response) => {
        const mapped = mapUserProfileFromApi(response?.data ?? response);
        const pdfUrl =
          mapped.pdfUrl ||
          (typeof response?.pdfUrl === 'string' && response.pdfUrl) ||
          (typeof response?.data?.pdfUrl === 'string' && response.data.pdfUrl) ||
          '';
        const isVerified =
          mapped.isVerified ||
          response?.data?.verificationStatus?.isVerified === true ||
          response?.verificationStatus?.isVerified === true ||
          response?.data?.isVerified === true ||
          response?.isVerified === true;
        return {
          ...mapped,
          ...(pdfUrl ? { pdfUrl } : null),
          isVerified: Boolean(isVerified),
        };
      },
      providesTags: (_result, _error, id) => [{ type: 'UserProfile', id }],
    }),

    /** PUT /users/:id */
    updateUserById: builder.mutation({
      query: ({ id, ...body }) => ({
        url: API_ROUTES.USERS_BY_ID(id),
        method: 'PUT',
        body,
      }),
      transformResponse: (response) => {
        const mapped = mapUserProfileFromApi(response?.data ?? response);
        const pdfUrl =
          mapped.pdfUrl ||
          (typeof response?.pdfUrl === 'string' && response.pdfUrl) ||
          (typeof response?.data?.pdfUrl === 'string' && response.data.pdfUrl) ||
          '';
        const isVerified =
          mapped.isVerified ||
          response?.data?.verificationStatus?.isVerified === true ||
          response?.verificationStatus?.isVerified === true ||
          response?.data?.isVerified === true ||
          response?.isVerified === true;
        return {
          ...mapped,
          ...(pdfUrl ? { pdfUrl } : null),
          isVerified: Boolean(isVerified),
        };
      },
      invalidatesTags: (_result, _error, { id }) => [{ type: 'UserProfile', id }],
    }),
  }),
});

export const { useGetUserByIdQuery, useUpdateUserByIdMutation } = usersApi;
