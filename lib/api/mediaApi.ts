import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'

export type MediaImageItem = {
  id: string
  filename: string
  url: string
  altText: string | null
}

export const mediaApi = createApi({
  reducerPath: 'mediaApi',
  baseQuery: fetchBaseQuery({ baseUrl: '/api/v1/dashboard' }),
  tagTypes: ['Media'],
  keepUnusedDataFor: 3600,
  refetchOnMountOrArgChange: false,
  refetchOnFocus: false,
  refetchOnReconnect: false,
  endpoints: (builder) => ({
    getMediaImages: builder.query<{ data: MediaImageItem[] }, void>({
      query: () => '/media?type=IMAGE',
      providesTags: ['Media'],
    }),
  }),
})

export const { useGetMediaImagesQuery } = mediaApi
