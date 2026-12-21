import 'server-only'
import prisma from '@/lib/db'
import type { Locale, NavItem } from '@/lib/types'
import { CACHE_TAGS, cachedQuery } from '@/lib/cache'

export const getPublicNavigationCategories = cachedQuery(
  async (locale: Locale): Promise<NavItem[]> => {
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
