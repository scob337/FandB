// Latest articles page — all published articles, newest first
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { PublicLayout } from '@/layouts/public/public-layout'
import { getArticles } from '@/lib/server/articles'
import { getPublicSiteContent } from '@/lib/server/site-content'
import { DEFAULT_PUBLIC_SITE_CONTENT } from '@/lib/site-content'
import { PickCard } from '@/features/home/pick-card'
import { Pagination } from '@/components/ui/pagination'
import { Breadcrumbs } from '@/components/ui/breadcrumbs'
import { EmptyState } from '@/components/ui/states'
import { AdSlot } from '@/components/ads/ad-slot'
import type { Locale } from '@/lib/types'

const locales = ['ar', 'en'] as const

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params
  const activeLocale = locales.includes(locale as Locale) ? (locale as Locale) : 'ar'
  const content = await getPublicSiteContent().catch(() => DEFAULT_PUBLIC_SITE_CONTENT)
  return {
    title: content.copy['home.topStories'][activeLocale],
  }
}

export default async function LatestArticlesPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>
  searchParams: Promise<{ page?: string }>
}) {
  const { locale } = await params
  const { page: pageStr } = await searchParams
  if (!locales.includes(locale as Locale)) notFound()

  const activeLocale = locale as Locale
  const isArabic = activeLocale === 'ar'
  const page = Math.max(1, Number(pageStr ?? 1) || 1)

  const [articlesResult, siteContent] = await Promise.all([
    getArticles({ locale: activeLocale, page }).catch(() => null),
    getPublicSiteContent().catch(() => DEFAULT_PUBLIC_SITE_CONTENT),
  ])

  const items = articlesResult?.items ?? []
  const pagination = articlesResult?.pagination
  const title = siteContent.copy['home.topStories'][activeLocale]
  const categoryFallback = siteContent.copy['home.categoryFallback'][activeLocale]

  return (
    <PublicLayout locale={activeLocale}>
      <div className="category-hero-banner bg-tone-182b2c text-white py-7 py-9 border-b border-tone-rgba-255-255-255-0-1-536e66">
        <div className="category-hero-content page-container mx-auto max-680:[width:min(100%_-_36px,_520px)] max-768:[width:min(100%_-_28px,_1320px)]">
          <Breadcrumbs
            locale={activeLocale}
            items={[
              { label: isArabic ? 'الرئيسية' : 'Home', href: `/${activeLocale}` },
              { label: title },
            ]}
          />
          <div className="category-header-content mt-4">
            <h1 className="category-page-title mt-0 mr-0 mb-scale-10px-933cc7 ml-0 text-size-clamp-28px-3-5vw-42px-9708ec font-extrabold tracking-tracking-0-03em-60c858">
              {title}
            </h1>
          </div>
        </div>
      </div>

      <div className="page-container mx-auto max-680:[width:min(100%_-_36px,_520px)] max-768:[width:min(100%_-_28px,_1320px)] py-9">
        <AdSlot placement="CATEGORY_TOP" locale={activeLocale} />
        {!items.length ? (
          <EmptyState locale={activeLocale} />
        ) : (
          <>
            <div className="picks-four-grid grid gap-6">
              {items.map((article) => (
                <PickCard
                  key={article.id}
                  article={article}
                  locale={activeLocale}
                  categoryFallback={categoryFallback}
                />
              ))}
            </div>
            {pagination && pagination.totalPages > 1 && (
              <div className="mt-10">
                <Pagination
                  page={page}
                  totalPages={pagination.totalPages}
                  baseHref={`/${activeLocale}/latest`}
                  locale={activeLocale}
                />
              </div>
            )}
          </>
        )}
      </div>
    </PublicLayout>
  )
}
