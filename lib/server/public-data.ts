import 'server-only'
import type { Prisma } from '@prisma/client'
import prisma from '@/lib/db'
import type { Locale, NavItem } from '@/lib/types'
import { CACHE_TAGS, cachedQuery } from '@/lib/cache'
import { TEMPORARY_VIDEO_SLUGS } from '@/lib/video'
import { getVideoAsideSettings } from '@/lib/server/site-content'

const temporaryVideoSlugs = new Set<string>(TEMPORARY_VIDEO_SLUGS)

function preferRealVideos<T extends { slug: string }>(videos: T[]) {
  const realVideos = videos.filter((video) => !temporaryVideoSlugs.has(video.slug))
  return realVideos.length ? realVideos : videos
}

export const getPublicNavigationCategories = cachedQuery(
  async (locale: Locale): Promise<NavItem[]> => {
    const categories = await prisma.category.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: 'asc' },
      include: { translations: { where: { locale } } },
    })
    const activeIds = new Set(categories.map((category) => category.id))
    const parents = categories.filter(
      (category) => !category.parentId || !activeIds.has(category.parentId),
    )
    return parents.map((category) => ({
      id: category.id,
      label: category.translations[0]?.name ?? category.slug,
      href: `/${locale}/category/${category.slug}`,
      sortOrder: category.sortOrder,
      isExternal: false,
      children: categories
        .filter((child) => child.parentId === category.id)
        .map((child) => ({
          id: child.id,
          label: child.translations[0]?.name ?? child.slug,
          href: `/${locale}/category/${child.slug}`,
          sortOrder: child.sortOrder,
          isExternal: false,
        })),
    }))
  },
  ['public-navigation-categories'],
  [CACHE_TAGS.categories, CACHE_TAGS.navigation],
)

export const getPublishedVideos = cachedQuery(
  async (locale: Locale, limit?: number) => {
    const queryOptions = {
      orderBy: [{ isFeatured: 'desc' }, { createdAt: 'desc' }],
      ...(limit ? { take: limit } : {}),
      include: { translations: { where: { locale } } },
    } satisfies Prisma.VideoFindManyArgs
    const realVideos = await prisma.video.findMany({
      ...queryOptions,
      where: {
        isPublished: true,
        slug: { notIn: [...TEMPORARY_VIDEO_SLUGS] },
      },
    })
    if (realVideos.length) return realVideos
    return prisma.video.findMany({
      ...queryOptions,
      where: {
        isPublished: true,
        slug: { in: [...TEMPORARY_VIDEO_SLUGS] },
      },
    })
  },
  ['published-videos'],
  [CACHE_TAGS.videos],
)

export const getVideoAsideVideos = cachedQuery(
  async (
    locale: Locale,
    context: { categoryId?: string; articleId?: string; limit?: number },
  ) => {
    const settings = await getVideoAsideSettings()
    const limit = context.limit ?? settings.limit
    if (settings.selectedVideoIds.length > 0) {
      const selected = await prisma.video.findMany({
        where: { id: { in: settings.selectedVideoIds }, isPublished: true },
        include: {
          translations: {
            where: { locale: { in: [locale, locale === 'ar' ? 'en' : 'ar'] } },
          },
        },
      })
      const order = new Map(settings.selectedVideoIds.map((id, index) => [id, index]))
      return preferRealVideos(selected)
        .sort((a, b) => (order.get(a.id) ?? 999) - (order.get(b.id) ?? 999))
        .slice(0, limit)
    }
    const videos = await prisma.video.findMany({
      where: {
        isPublished: true,
        OR: [
          ...(context.articleId ? [{ articleId: context.articleId }] : []),
          ...(context.categoryId ? [{ categoryId: context.categoryId }] : []),
          { categoryId: null, articleId: null },
          { isFeatured: true },
        ],
      },
      orderBy: [{ isFeatured: 'desc' }, { createdAt: 'desc' }],
      include: {
        translations: {
          where: { locale: { in: [locale, locale === 'ar' ? 'en' : 'ar'] } },
        },
      },
    })
    const visibleVideos = preferRealVideos(videos)
    const priority = (video: (typeof videos)[number]) => {
      if (context.articleId && video.articleId === context.articleId) return 0
      if (context.categoryId && video.categoryId === context.categoryId) return 1
      if (!video.categoryId && !video.articleId) return 2
      return video.isFeatured ? 3 : 4
    }

    return visibleVideos
      .sort((a, b) => priority(a) - priority(b))
      .slice(0, limit)
  },
  ['video-aside'],
  [CACHE_TAGS.videos, CACHE_TAGS.settings],
)

export async function getPublicVideoAsideVideos(
  locale: Locale,
  context: { categoryId?: string; articleId?: string; limit?: number },
) {
  try {
    return await getVideoAsideVideos(locale, context)
  } catch (error) {
    console.error('Failed to load public video aside; rendering without optional videos', error)
    return []
  }
}

export const getPublishedEvents = cachedQuery(
  async (locale: Locale) => {
    return prisma.event.findMany({
      where: { isPublished: true },
      orderBy: { startsAt: 'asc' },
      include: { translations: { where: { locale } } },
    })
  },
  ['published-events'],
  [CACHE_TAGS.events],
)

export const getPublishedMagazineIssues = cachedQuery(
  async (locale: Locale) => {
    return prisma.magazineIssue.findMany({
      where: { publishedAt: { not: null } },
      orderBy: { issueNumber: 'desc' },
      include: { translations: { where: { locale } } },
    })
  },
  ['published-magazine-issues'],
  [CACHE_TAGS.magazine],
)

export const getLatestMagazineIssue = cachedQuery(
  async (locale: Locale) => {
    return prisma.magazineIssue.findFirst({
      orderBy: { issueNumber: 'desc' },
      include: { translations: { where: { locale } } },
    })
  },
  ['latest-magazine-issue'],
  [CACHE_TAGS.magazine],
)
