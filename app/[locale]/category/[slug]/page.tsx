// Category page — dynamic, server-rendered
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getCategoryBySlug } from '@/lib/server/categories'
import { getArticles } from '@/lib/server/articles'
import { PublicLayout } from '@/layouts/public/public-layout'
import { CategoryPage } from '@/features/categories/category-page'
import type { Locale } from '@/lib/types'
import { AdSlot } from '@/components/ads/ad-slot'
import { getPublicVideoAsideVideos } from '@/lib/server/public-data'
import { getVideoAsideSettings } from '@/lib/server/site-content'
import { toPublicVideo } from '@/lib/video'

type Props = {
  params: Promise<{ locale: string; slug: string }>
  searchParams: Promise<{ page?: string }>
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string; slug: string }> }): Promise<Metadata> {
  const { locale, slug } = await params
  const category = await getCategoryBySlug(slug, locale as Locale).catch(() => null)
  if (!category) return {}

  return {
    title: category.seoTitle ?? category.name,
    description: category.seoDesc ?? category.description ?? undefined,
  }
}

export default async function CategoryRoute({ params, searchParams }: Props) {
  const { locale, slug } = await params
  const { page: pageStr } = await searchParams

  if (!['ar', 'en'].includes(locale)) notFound()
  const l = locale as Locale
  const page = Number(pageStr ?? 1)

  const [categoryResult, articlesResultResult] = await Promise.allSettled([
    getCategoryBySlug(slug, l).catch(() => null),
    getArticles({ locale: l, categorySlug: slug, page }).catch(() => null),
  ])
  const category = categoryResult.status === 'fulfilled' ? categoryResult.value : null
  const articlesResult =
    articlesResultResult.status === 'fulfilled' ? articlesResultResult.value : null

  if (!category) notFound()
  const videoAsideSettings = await getVideoAsideSettings()
  const asideVideos =
    videoAsideSettings.enabled && videoAsideSettings.pages.listing
      ? await getPublicVideoAsideVideos(l, {
          categoryId: category.id,
          limit: videoAsideSettings.limit,
        })
      : []

  return (
    <PublicLayout locale={l}>
      <div className="page-container mx-auto max-680:[width:min(100%_-_36px,_520px)] max-768:[width:min(100%_-_28px,_1320px)]">
        <AdSlot placement="CATEGORY_TOP" locale={l} />
      </div>
      <CategoryPage
        locale={l}
        category={category}
        articlesResult={articlesResult}
        page={page}
        slug={slug}
        videoAsideSettings={videoAsideSettings}
        asideVideos={asideVideos.map((video) => toPublicVideo(video, l))}
      />
    </PublicLayout>
  )
}
