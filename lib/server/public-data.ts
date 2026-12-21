import 'server-only'
import prisma from '@/lib/db'
import type { Locale, NavItem } from '@/lib/types'
import { CACHE_TAGS, cachedQuery } from '@/lib/cache'
import { isDatabaseAvailable } from '@/lib/server/database'
import { getDemoMagazineIssues } from '@/lib/server/demo-data'
import mockData from '@/src/demo/mock-data.json'

export const getPublicNavigationCategories = cachedQuery(
  async (locale: Locale): Promise<NavItem[]> => {
    if (!(await isDatabaseAvailable())) {
      return mockData.categories
        .filter((category) => category.isActive && category.parentId === null)
        .sort((a, b) => a.order - b.order)
        .map((category) => ({
          id: category.id,
          label: category.name[locale],
          href: `/${locale}/category/${category.slug[locale]}`,
          sortOrder: category.order,
          isExternal: false,
          children: mockData.categories
            .filter((child) => child.isActive && child.parentId === category.id)
            .sort((a, b) => a.order - b.order)
            .map((child) => ({
              id: child.id,
              label: child.name[locale],
              href: `/${locale}/category/${child.slug[locale]}`,
              sortOrder: child.order,
              isExternal: false,
            })),
        }))
    }

    try {
      const categories = await prisma.category.findMany({
        where: { isActive: true, parentId: null },
        orderBy: { sortOrder: 'asc' },
        include: {
          translations: { where: { locale } },
          children: {
            where: { isActive: true },
            orderBy: { sortOrder: 'asc' },
            include: { translations: { where: { locale } } },
          },
        },
      })
      return categories.map((category) => ({
        id: category.id,
        label: category.translations[0]?.name ?? category.slug,
        href: `/${locale}/category/${category.slug}`,
        sortOrder: category.sortOrder,
        isExternal: false,
        children: category.children.map((child) => ({
          id: child.id,
          label: child.translations[0]?.name ?? child.slug,
          href: `/${locale}/category/${child.slug}`,
          sortOrder: child.sortOrder,
          isExternal: false,
        })),
      }))
    } catch {
      return []
    }
  },
  ['public-navigation-categories'],
  [CACHE_TAGS.categories, CACHE_TAGS.navigation],
)

export const getPublishedVideos = cachedQuery(
  async (locale: Locale, limit?: number) => {
    if (!(await isDatabaseAvailable())) {
      const videos = mockData.articles
        .filter((article) => article.status === 'PUBLISHED' && article.videoUrl)
        .sort((a, b) => b.priority - a.priority)
        .slice(0, limit)
        .map((article) => ({
          id: `video-${article.id}`,
          slug: article.translations[locale].slug,
          youtubeId: null,
          embedUrl: article.videoUrl,
          thumbnailUrl: article.featuredImage,
          duration: article.readingTime * 60,
          translations: [{
            title: article.translations[locale].title,
            description: article.translations[locale].excerpt,
          }],
        }))
      return videos
    }

    try {
      return await prisma.video.findMany({
        where: { isPublished: true },
        orderBy: { createdAt: 'desc' },
        ...(limit ? { take: limit } : {}),
        include: { translations: { where: { locale } } },
      })
    } catch {
      return []
    }
  },
  ['published-videos'],
  [CACHE_TAGS.videos],
)

export const getPublishedEvents = cachedQuery(
  async (locale: Locale) => {
    if (!(await isDatabaseAvailable())) {
      return []
    }

    try {
      return await prisma.event.findMany({
        where: { isPublished: true },
        orderBy: { startsAt: 'asc' },
        include: { translations: { where: { locale } } },
      })
    } catch {
      return []
    }
  },
  ['published-events'],
  [CACHE_TAGS.events],
)

export const getPublishedMagazineIssues = cachedQuery(
  async (locale: Locale) => {
    if (!(await isDatabaseAvailable())) {
      return getDemoMagazineIssues(locale)
    }

    try {
      return await prisma.magazineIssue.findMany({
        where: { publishedAt: { not: null } },
        orderBy: { issueNumber: 'desc' },
        include: { translations: { where: { locale } } },
      })
    } catch {
      return []
    }
  },
  ['published-magazine-issues'],
  [CACHE_TAGS.magazine],
)

export const getLatestMagazineIssue = cachedQuery(
  async (locale: Locale) => {
    if (!(await isDatabaseAvailable())) {
      return getDemoMagazineIssues(locale)[0] ?? null
    }

    try {
      return await prisma.magazineIssue.findFirst({
        orderBy: { issueNumber: 'desc' },
        include: { translations: { where: { locale } } },
      })
    } catch {
      return null
    }
  },
  ['latest-magazine-issue'],
  [CACHE_TAGS.magazine],
)
