import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'
import type { ArticleListItem, PaginatedResponse } from '@/lib/types'

export const articlesApi = createApi({
  reducerPath: 'articlesApi',
  baseQuery: fetchBaseQuery({ baseUrl: '/api/v1' }),
  tagTypes: ['Article'],
  keepUnusedDataFor: 3600,
  refetchOnMountOrArgChange: false,
  refetchOnFocus: false,
  refetchOnReconnect: false,
  endpoints: (builder) => ({
    getArticles: builder.query<
      { data: PaginatedResponse<ArticleListItem> },
      { locale: string; page?: number; pageSize?: number; categorySlug?: string; search?: string }
    >({
      query: ({ locale, page = 1, pageSize = 12, categorySlug, search }) => {
        const params = new URLSearchParams({ locale, page: String(page), pageSize: String(pageSize) })
        if (categorySlug) params.set('categorySlug', categorySlug)
        if (search) params.set('search', search)
        return `/articles?${params}`
      },
      providesTags: ['Article'],
    }),
    getArticleBySlug: builder.query<{ data: ArticleListItem }, { slug: string; locale: string }>({
      query: ({ slug, locale }) => `/articles/${slug}?locale=${locale}`,
      providesTags: ['Article'],
    }),
  }),
})

export const { useGetArticlesQuery, useGetArticleBySlugQuery } = articlesApi
