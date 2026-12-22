import 'server-only'
import prisma from '@/lib/db'
import { CACHE_TAGS, cachedQuery } from '@/lib/cache'

export const getCachedDashboardStats = cachedQuery(
  async (publicPreview: boolean) => {
    try {
      if (publicPreview) {
        const [publishedResult, recentResult] = await Promise.allSettled([
          prisma.article.count({ where: { status: 'PUBLISHED', deletedAt: null } }),
          prisma.article.findMany({
            where: { status: 'PUBLISHED', deletedAt: null },
            take: 5,
            orderBy: { updatedAt: 'desc' },
            include: {
              _count: { select: { articleViews: true } },
              translations: { where: { locale: 'ar' } },
            },
          }),
        ])
        if (publishedResult.status === 'rejected') throw publishedResult.reason
        if (recentResult.status === 'rejected') throw recentResult.reason
        const publishedCount = publishedResult.value
        const recentArticles = recentResult.value
        return {
          articleCount: publishedCount,
          publishedCount,
          draftCount: 0,
          userCount: 0,
          recentArticles: recentArticles.map((article) => ({
            ...article,
            viewCount: article._count.articleViews,
            user: { name: '' },
          })),
          activityArticles: [],
        }
      }

      const [articleResult, publishedResult, draftResult, userResult, recentResult, activityResult] =
        await Promise.allSettled([
          prisma.article.count({ where: { deletedAt: null } }),
          prisma.article.count({ where: { status: 'PUBLISHED', deletedAt: null } }),
          prisma.article.count({ where: { status: 'DRAFT', deletedAt: null } }),
          prisma.user.count({ where: { deletedAt: null } }),
          prisma.article.findMany({
            where: { deletedAt: null },
            take: 5,
            orderBy: { updatedAt: 'desc' },
            include: {
              _count: { select: { articleViews: true } },
              translations: { where: { locale: 'ar' } },
              user: { select: { name: true } },
            },
          }),
          prisma.article.findMany({
            where: { deletedAt: null, createdAt: { gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) } },
            select: { createdAt: true, status: true },
          }),
        ])
      if (
        articleResult.status === 'rejected' ||
        publishedResult.status === 'rejected' ||
        draftResult.status === 'rejected' ||
        userResult.status === 'rejected' ||
        recentResult.status === 'rejected' ||
        activityResult.status === 'rejected'
      ) {
        throw new AggregateError(
          [
            articleResult.status === 'rejected' ? articleResult.reason : null,
            publishedResult.status === 'rejected' ? publishedResult.reason : null,
            draftResult.status === 'rejected' ? draftResult.reason : null,
            userResult.status === 'rejected' ? userResult.reason : null,
            recentResult.status === 'rejected' ? recentResult.reason : null,
            activityResult.status === 'rejected' ? activityResult.reason : null,
          ].filter(Boolean),
          'Failed to load dashboard statistics',
        )
      }
      return {
        articleCount: articleResult.value,
        publishedCount: publishedResult.value,
        draftCount: draftResult.value,
        userCount: userResult.value,
        recentArticles: recentResult.value.map((article) => ({
          ...article,
          viewCount: article._count.articleViews,
        })),
        activityArticles: activityResult.value,
      }
    } catch {
      return { articleCount: 0, publishedCount: 0, draftCount: 0, userCount: 0, recentArticles: [], activityArticles: [] }
    }
  },
  ['dashboard-stats'],
  [CACHE_TAGS.articles, CACHE_TAGS.users],
)

export async function getDashboardVisitorStats() {
  const now = new Date()
  const windowStart = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000)
  const windows = Array.from({ length: 6 }, (_, index) => {
    const start = new Date(windowStart.getTime() + index * 5 * 24 * 60 * 60 * 1000)
    const end = index === 5
      ? now
      : new Date(start.getTime() + 5 * 24 * 60 * 60 * 1000)
    return { start, end }
  })

  const [totalVisitors, recentVisitors, visitorGroups] = await Promise.all([
    prisma.siteVisitor.count(),
    prisma.siteVisitor.count({ where: { lastSeenAt: { gte: windowStart } } }),
    Promise.all(
      windows.map(({ start, end }) =>
        prisma.siteVisit.groupBy({
          by: ['visitorId'],
          where: { visitedAt: { gte: start, lt: end } },
        }),
      ),
    ),
  ])

  return {
    totalVisitors,
    recentVisitors,
    visitorBuckets: visitorGroups.map((visitors) => visitors.length),
  }
}

export const getCachedDashboardArticles = cachedQuery(
  async (
    page: number = 1,
    pageSize: number = 20,
    publicPreview: boolean = false,
    categoryIds: string[] | null = null,
  ) => {
    try {
      const skip = (page - 1) * pageSize
      const where = publicPreview
        ? { deletedAt: null, status: 'PUBLISHED' as const }
        : {
            deletedAt: null,
            ...(categoryIds === null
              ? {}
              : { categories: { some: { categoryId: { in: categoryIds } } } }),
          }
      const [itemsResult, totalResult] = await Promise.allSettled([
        prisma.article.findMany({
          where,
          skip,
          take: pageSize,
          orderBy: { updatedAt: 'desc' },
          include: {
            translations: { where: { locale: 'ar' } },
            ...(publicPreview
              ? {}
              : {
                  user: { select: { name: true } },
                  author: { select: { id: true, translations: { where: { locale: 'ar' } } } },
                }),
          },
        }),
        prisma.article.count({ where }),
      ])
      if (itemsResult.status === 'rejected') throw itemsResult.reason
      if (totalResult.status === 'rejected') throw totalResult.reason
      return { items: itemsResult.value, total: totalResult.value }
    } catch {
      return { items: [], total: 0 }
    }
  },
  ['dashboard-articles'],
  [CACHE_TAGS.articles],
)

export const getCachedDashboardCategories = cachedQuery(
  async (publicPreview: boolean) => {
    const categories = await prisma.category.findMany({
      where: publicPreview ? { isActive: true } : undefined,
      orderBy: { sortOrder: 'asc' },
      include: {
        translations: true,
        _count: { select: { articles: true } },
      },
    })
    return categories
  },
  ['dashboard-categories'],
  [CACHE_TAGS.categories, CACHE_TAGS.articles],
)

export const getCachedDashboardAuthors = cachedQuery(
  async (publicPreview: boolean) => {
    try {
      return await prisma.author.findMany({
        where: publicPreview ? { isActive: true } : undefined,
        orderBy: { createdAt: 'desc' },
        include: {
          translations: true,
          ...(!publicPreview ? { _count: { select: { articles: true } } } : {}),
        },
      })
    } catch {
      return []
    }
  },
  ['dashboard-authors'],
  [CACHE_TAGS.authors, CACHE_TAGS.articles],
)

export const getCachedDashboardEvents = cachedQuery(
  async (publicPreview: boolean) => {
    return prisma.event.findMany({
      where: publicPreview ? { isPublished: true } : undefined,
      orderBy: { startsAt: 'desc' },
      include: { translations: true },
    })
  },
  ['dashboard-events'],
  [CACHE_TAGS.events],
)

export const getCachedDashboardMagazine = cachedQuery(
  async (publicPreview: boolean) => {
    return prisma.magazineIssue.findMany({
      where: publicPreview ? { publishedAt: { not: null } } : undefined,
      orderBy: { issueNumber: 'desc' },
      include: { translations: true },
    })
  },
  ['dashboard-magazine'],
  [CACHE_TAGS.magazine],
)

export const getCachedDashboardVideos = cachedQuery(
  async (
    publicPreview: boolean,
    categoryIds: string[] | null = null,
    includeGeneral: boolean = false,
  ) => {
    return prisma.video.findMany({
      where: publicPreview
        ? { isPublished: true }
        : categoryIds === null
          ? undefined
          : {
              OR: [
                { categoryId: { in: categoryIds } },
                {
                  article: {
                    categories: { some: { categoryId: { in: categoryIds } } },
                  },
                },
                ...(includeGeneral
                  ? [{ categoryId: null, articleId: null }]
                  : []),
              ],
            },
      orderBy: { createdAt: 'desc' },
      include: { translations: true },
    })
  },
  ['dashboard-videos'],
  [CACHE_TAGS.videos],
)

export const getCachedDashboardAds = cachedQuery(
  async (publicPreview: boolean) => {
    return prisma.advertisement.findMany({
      where: publicPreview ? { status: 'ACTIVE' } : undefined,
      ...(publicPreview
        ? {
            select: {
              id: true,
              title: true,
              imageUrl: true,
              targetUrl: true,
              placement: true,
              status: true,
              priority: true,
            },
          }
        : {}),
      orderBy: [{ priority: 'desc' }, { createdAt: 'desc' }],
    })
  },
  ['dashboard-ads'],
  [CACHE_TAGS.ads],
)

export const getCachedDashboardMedia = cachedQuery(
  async () => {
    return prisma.media.findMany({
      select: {
        id: true,
        type: true,
        filename: true,
        url: true,
        size: true,
        altText: true,
        caption: true,
      },
      orderBy: { createdAt: 'desc' },
      take: 40,
    })
  },
  ['dashboard-media'],
  [CACHE_TAGS.media],
)

export const getCachedDashboardTags = cachedQuery(
  async () => {
    try {
      return await prisma.tag.findMany({
        orderBy: { createdAt: 'desc' },
        include: { _count: { select: { articles: true } } },
      })
    } catch {
      return []
    }
  },
  ['dashboard-tags'],
  [CACHE_TAGS.tags, CACHE_TAGS.articles],
)

export const getCachedDashboardUsers = cachedQuery(
  async () => {
    try {
      return await prisma.user.findMany({
        where: { deletedAt: null },
        orderBy: { createdAt: 'desc' },
        include: {
          roles: {
            include: {
              role: {
                include: { rolePermissions: { include: { permission: true } } },
              },
            },
          },
          userPermissions: { include: { permission: true } },
          categoryAccess: { select: { categoryId: true } },
        },
      })
    } catch {
      return []
    }
  },
  ['dashboard-users'],
  [CACHE_TAGS.users],
)

export const getCachedDashboardActivity = cachedQuery(
  async () => {
    try {
      return await prisma.activityLog.findMany({
        orderBy: { createdAt: 'desc' },
        take: 50,
        include: { user: true },
      })
    } catch {
      return []
    }
  },
  ['dashboard-activity'],
  [CACHE_TAGS.activity],
)

export const getCachedDashboardSettings = cachedQuery(
  async () => {
    const settingsList = await prisma.siteSettings.findMany()
    return settingsList.reduce<Record<string, string>>((acc, curr) => {
      if (typeof curr.value === 'string') acc[curr.key] = curr.value
      return acc
    }, {})
  },
  ['dashboard-settings'],
  [CACHE_TAGS.settings],
)

export const getCachedDashboardProfile = cachedQuery(
  async (userId: string) => {
    return prisma.user.findUnique({
      where: { id: userId },
      select: {
        name: true,
        username: true,
        email: true,
        bio: true,
        avatarUrl: true,
        roles: { include: { role: true } },
      },
    })
  },
  ['dashboard-profile'],
  [CACHE_TAGS.users],
)
