import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

export const apiSlice = createApi({
  reducerPath: 'api',
  baseQuery: fetchBaseQuery({ baseUrl: 'https://jsonplaceholder.typicode.com/' }),
  endpoints: (builder) => ({
    getSuccessPost: builder.query<any, void>({
      query: () => 'posts/1',
    }),
    getNotFoundPost: builder.query<any, void>({
      query: () => 'posts/999999', // Triggers 404
    }),
    getServerError: builder.query<any, void>({
      // Fetching an absolute URL will bypass the baseUrl
      query: () => 'https://httpbin.org/status/500', // Triggers 500
    }),
    getNetworkError: builder.query<any, void>({
      query: () => 'https://invalid-domain-xyz-999.com/non-existent-path', // Triggers Network FETCH_ERROR
    }),
  }),
});

export const {
  useGetSuccessPostQuery,
  useLazyGetSuccessPostQuery,
  useLazyGetNotFoundPostQuery,
  useLazyGetServerErrorQuery,
  useLazyGetNetworkErrorQuery,
} = apiSlice;
