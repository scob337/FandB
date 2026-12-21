// Homepage — now server-rendered with real data, falls back gracefully
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { PublicLayout } from '@/layouts/public/public-layout'
import { HomePage } from '@/features/home/home-page'
import {
  getArticles,
  getBreakingNews,
  getFeaturedArticles,
} from '@/lib/server/articles'
import { getLatestMagazineIssue, getPublishedVideos } from '@/lib/server/public-data'
import { getPublicSiteContent } from '@/lib/server/site-content'
import { DEFAULT_PUBLIC_SITE_CONTENT } from '@/lib/site-content'

const locales = ['ar', 'en'] as const
type Locale = (typeof locales)[number]

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params
  const isArabic = locale === 'ar'
  return {
    title: isArabic ? 'الرئيسية' : 'Home',
  }
}

export const dynamic = 'force-dynamic'

export default async function LocaleHomePage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  if (!locales.includes(locale as Locale)) notFound()

  const activeLocale = locale as Locale
  const [featuredResult, latestResultResult, breakingResult, videosResult, magazineResult, siteContentResult] =
    await Promise.allSettled([
      getFeaturedArticles(activeLocale, 5).catch(() => []),
      getArticles({ locale: activeLocale, pageSize: 5 }).catch(() => {
        return { items: [] }
      }),
      getBreakingNews(activeLocale).catch(() => {
        return null
      }),
      getPublishedVideos(activeLocale, 3).catch(() => {
        return []
      }),
      getLatestMagazineIssue(activeLocale).catch(() => {
        return null
      }),
      getPublicSiteContent(),
    ])
  const featuredArticles =
    featuredResult.status === 'fulfilled' ? featuredResult.value : []
  const latestResult =
    latestResultResult.status === 'fulfilled'
      ? latestResultResult.value
      : { items: [] }
  const breakingNews =
    breakingResult.status === 'fulfilled' ? breakingResult.value : null
  const videos = videosResult.status === 'fulfilled' ? videosResult.value : []
  const magazineIssue =
    magazineResult.status === 'fulfilled' ? magazineResult.value : null
  const siteContent =
    siteContentResult.status === 'fulfilled'
      ? siteContentResult.value
      : DEFAULT_PUBLIC_SITE_CONTENT

  return (
    <PublicLayout locale={activeLocale}>
      <HomePage
        locale={activeLocale}
        siteContent={siteContent}
        featuredArticles={featuredArticles}
        latestArticles={latestResult.items}
        breakingNews={breakingNews}
        magazineIssue={
          magazineIssue
            ? {
                issueNumber: magazineIssue.issueNumber,
                title: magazineIssue.translations[0]?.title ?? '',
                coverUrl: magazineIssue.coverUrl,
                pdfUrl: magazineIssue.pdfUrl,
              }
            : null
        }
        videos={videos.map((video) => ({
          id: video.id,
          title: video.translations[0]?.title ?? video.slug,
          description: video.translations[0]?.description ?? null,
          youtubeId: video.youtubeId,
          embedUrl: video.embedUrl,
          thumbnailUrl: video.thumbnailUrl,
          duration: video.duration,
        }))}
      />
    </PublicLayout>
  )
}
