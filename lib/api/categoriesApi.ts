import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'
import type { CategoryItem } from '@/lib/types'

export const categoriesApi = createApi({
  reducerPath: 'categoriesApi',
  baseQuery: fetchBaseQuery({ baseUrl: '/api/v1' }),
  tagTypes: ['Category'],
  keepUnusedDataFor: 3600,
  refetchOnMountOrArgChange: false,
  refetchOnFocus: false,
  refetchOnReconnect: false,
  endpoints: (builder) => ({
    getCategories: builder.query<{ data: CategoryItem[] }, { locale: string }>({
      query: ({ locale }) => `/categories?locale=${locale}`,
      providesTags: ['Category'],
    }),
  }),
})

export const { useGetCategoriesQuery } = categoriesApi
