// Homepage — now server-rendered with real data, falls back gracefully
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { PublicLayout } from '@/layouts/public/public-layout'
import { HomePage } from '@/features/home/home-page'
import {
  getArticles,
  getArticlesByIds,
  getBreakingNews,
  getFeaturedArticles,
} from '@/lib/server/articles'
import {
  getLatestMagazineIssue,
  getPublicVideoAsideVideos,
} from '@/lib/server/public-data'
import { getOpinions, getPublicSiteContent, getVideoAsideSettings } from '@/lib/server/site-content'
import { DEFAULT_PUBLIC_SITE_CONTENT } from '@/lib/site-content'
import prisma from '@/lib/db'
import { getPublicPageMetadata } from '@/lib/site-metadata'

const locales = ['ar', 'en'] as const
type Locale = (typeof locales)[number]

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params
  const content = await getPublicSiteContent()
  return getPublicPageMetadata(content, 'home', locale === 'en' ? 'en' : 'ar')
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
  const [featuredResult, latestResultResult, breakingResult, videosResult, magazineResult, siteContentResult, asideSettingsResult, opinionsResult] =
    await Promise.allSettled([
      getFeaturedArticles(activeLocale, 5).catch(() => []),
      getArticles({ locale: activeLocale, pageSize: 5 }).catch(() => {
        return { items: [] }
      }),
      getBreakingNews(activeLocale).catch(() => {
        return []
      }),
      getPublicVideoAsideVideos(activeLocale, { limit: 3 }).catch(() => {
        return []
      }),
      getLatestMagazineIssue(activeLocale).catch(() => {
        return null
      }),
      getPublicSiteContent(),
      getVideoAsideSettings(),
      getOpinions().catch(() => []),
    ])
  const featuredArticles =
    featuredResult.status === 'fulfilled' ? featuredResult.value : []
  const latestResult =
    latestResultResult.status === 'fulfilled'
      ? latestResultResult.value
      : { items: [] }
  const breakingNews =
    breakingResult.status === 'fulfilled' ? breakingResult.value : []
  const videos = videosResult.status === 'fulfilled' ? videosResult.value : []
  const magazineIssue =
    magazineResult.status === 'fulfilled' ? magazineResult.value : null
  const siteContent =
    siteContentResult.status === 'fulfilled'
      ? siteContentResult.value
      : DEFAULT_PUBLIC_SITE_CONTENT
  const videoAsideSettings =
    asideSettingsResult.status === 'fulfilled'
      ? asideSettingsResult.value
      : {
          enabled: true,
          title: { ar: 'مرئيات مال وأعمال', en: "Mal & A'mal Videos" },
          pages: { home: true, listing: true, article: true },
          limit: 4,
          selectedVideoIds: [],
        }
  const opinions =
    opinionsResult.status === 'fulfilled'
      ? opinionsResult.value
          .filter((opinion) => opinion.enabled)
          .map((opinion) => ({
            id: opinion.id,
            title: opinion.title[activeLocale] || opinion.title.ar || opinion.title.en,
            authorName: opinion.authorName,
            authorRole: opinion.authorRole,
            imageUrl: opinion.imageUrl,
          }))
      : []
  const asideVideos =
    videoAsideSettings.enabled && videoAsideSettings.pages.home
      ? await getPublicVideoAsideVideos(activeLocale, { limit: videoAsideSettings.limit })
      : []
  const heroArticleIds = siteContent.heroArticleIds
  const heroArticles = heroArticleIds.length
    ? await getArticlesByIds(activeLocale, heroArticleIds).catch(() => [])
    : []
  const resolvedFeaturedArticles = heroArticles.length
    ? heroArticles
    : featuredArticles
  const homeSectionSettings = siteContent.homeSections.filter(
    (section) => section.enabled && section.categoryId,
  )
  const sectionCategories = homeSectionSettings.length
    ? await prisma.category.findMany({
        where: {
          id: { in: homeSectionSettings.map((section) => section.categoryId) },
          isActive: true,
        },
        include: { translations: { where: { locale: activeLocale } } },
      }).catch((error: unknown) => {
        console.error('Failed to load homepage section categories', error)
        return []
      })
    : []
  const sectionCategoryById = new Map(
    sectionCategories.map((category) => [category.id, category]),
  )
  const resolvedCategorySections = await Promise.all(
    homeSectionSettings.flatMap((section) => {
      const category = sectionCategoryById.get(section.categoryId)
      if (!category) return []
      return [
        getArticles({
          locale: activeLocale,
          categorySlug: category.slug,
          pageSize: 4,
        }).then((result) => ({
          id: section.id,
          title: section.title[activeLocale] || category.translations[0]?.name || category.slug,
          slug: category.slug,
          layout: section.layout,
          articles: result.items,
        })).catch((error: unknown) => {
          console.error(`Failed to load homepage articles for category ${category.slug}`, error)
          return null
        }),
      ]
    }),
  )
  const categorySections = resolvedCategorySections.filter(
    (section): section is NonNullable<typeof section> =>
      section !== null,
  )

  return (
    <PublicLayout locale={activeLocale}>
      <HomePage
        locale={activeLocale}
        siteContent={siteContent}
        featuredArticles={resolvedFeaturedArticles}
        latestArticles={latestResult.items}
        breakingNews={breakingNews}
        magazineIssue={
          magazineIssue
            ? {
                id: magazineIssue.id,
                issueNumber: magazineIssue.issueNumber,
                title: magazineIssue.translations[0]?.title ?? '',
                coverUrl: magazineIssue.coverUrl,
                pdfUrl: magazineIssue.pdfUrl,
              }
            : null
        }
        videos={videos.map((video) => ({
          id: video.id,
          title:
            video.translations.find((translation) => translation.locale === activeLocale)?.title ??
            video.translations[0]?.title ??
            video.slug,
          description:
            video.translations.find((translation) => translation.locale === activeLocale)?.description ??
            video.translations[0]?.description ??
            null,
          youtubeId: video.youtubeId,
          embedUrl: video.embedUrl,
          thumbnailUrl: video.thumbnailUrl,
          duration: video.duration,
        }))}
        asideVideos={asideVideos.map((video) => ({
          id: video.id,
          title:
            video.translations.find((translation) => translation.locale === activeLocale)?.title ??
            video.translations[0]?.title ??
            video.slug,
          description:
            video.translations.find((translation) => translation.locale === activeLocale)?.description ??
            video.translations[0]?.description ??
            null,
          youtubeId: video.youtubeId,
          embedUrl: video.embedUrl,
          thumbnailUrl: video.thumbnailUrl,
          duration: video.duration,
        }))}
        videoAsideSettings={videoAsideSettings}
        categorySections={categorySections}
        opinions={opinions}
      />
    </PublicLayout>
  )
}
