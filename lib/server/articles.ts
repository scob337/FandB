import 'server-only'
import type { ArticleStatus, Prisma } from '@prisma/client'
import prisma from '@/lib/db'
import type { Locale } from '@/lib/types'
import { renderArticleContent } from '@/lib/article-content'
import { CACHE_TAGS, cachedQuery } from '@/lib/cache'

export type GetArticlesParams = {
  locale: Locale
  page?: number
  pageSize?: number
  categorySlug?: string
  status?: ArticleStatus
  search?: string
  isFeatured?: boolean
  isBreaking?: boolean
}

export const getArticles = cachedQuery(
  async ({
    locale,
    page = 1,
    pageSize = 12,
    categorySlug,
    status = 'PUBLISHED',
    search,
    isFeatured,
    isBreaking,
  }: GetArticlesParams) => {
  const skip = (page - 1) * pageSize

  const categoryIds = categorySlug
    ? await prisma.category.findMany({
        where: { slug: categorySlug, isActive: true },
        select: {
          id: true,
          children: {
            where: { isActive: true },
            select: { id: true },
          },
        },
      }).then((categories) =>
        categories.flatMap((category) => [
          category.id,
          ...category.children.map((child) => child.id),
        ]),
      )
    : []

  const where: Prisma.ArticleWhereInput = {
    deletedAt: null,
    status,
    ...(isFeatured !== undefined && { isFeatured }),
    ...(isBreaking !== undefined && { isBreaking }),
    ...(categorySlug && {
      categories: { some: { categoryId: { in: categoryIds } } },
    }),
    translations: {
      some: {
        locale,
        status,
        ...(search?.trim() && {
          OR: [
            { title: { contains: search.trim(), mode: 'insensitive' } },
            { excerpt: { contains: search.trim(), mode: 'insensitive' } },
            { contentHtml: { contains: search.trim(), mode: 'insensitive' } },
          ],
        }),
      },
    },
  }

  const [itemsResult, totalResult] = await Promise.allSettled([
    prisma.article.findMany({
      where,
      skip,
      take: pageSize,
      orderBy: [
        { publishedAt: { sort: 'desc', nulls: 'last' } },
        { createdAt: 'desc' },
      ],
      include: {
        _count: { select: { articleViews: true } },
        translations: { where: { locale } },
        author: {
          include: { translations: { where: { locale } } },
        },
        categories: {
          include: {
            category: {
              include: { translations: { where: { locale } } },
            },
          },
        },
      },
    }),
    prisma.article.count({ where }),
  ])

  if (itemsResult.status === 'rejected') throw itemsResult.reason
  if (totalResult.status === 'rejected') throw totalResult.reason

  const items = itemsResult.value
  const total = totalResult.value

  return {
    items: items.map((a) => {
      const t = a.translations[0]
      return {
        id: a.id,
        status: a.status,
        featuredImage: a.featuredImage,
        viewCount: a._count.articleViews,
        readingTime: a.readingTime,
        isFeatured: a.isFeatured,
        isBreaking: a.isBreaking,
        publishedAt: a.publishedAt?.toISOString() ?? null,
        author: a.author
          ? {
              id: a.author.id,
              slug: a.author.slug,
              nameAr: a.author.translations.find(t => t.locale === 'ar')?.name ?? '',
              nameEn: a.author.translations.find(t => t.locale === 'en')?.name ?? '',
              avatarUrl: a.author.avatarUrl,
              bio:
                a.author.translations.find(t => t.locale === locale)?.bio ??
                a.author.translations.find(t => t.locale === 'ar')?.bio ??
                null,
            }
          : null,
        translation: {
          locale,
          title: t?.title ?? '',
          slug: t?.slug ?? '',
          excerpt: t?.excerpt ?? null,
        },
        categories: a.categories.map((ac) => ({
          id: ac.category.id,
          slug: ac.category.slug,
          name: ac.category.translations[0]?.name ?? ac.category.slug,
        })),
      }
    }),
    pagination: {
      page,
      pageSize,
      total,
      totalPages: Math.ceil(total / pageSize),
      hasNext: page * pageSize < total,
      hasPrev: page > 1,
    },
  }
},
  ['articles-list'],
  [CACHE_TAGS.articles, CACHE_TAGS.categories, CACHE_TAGS.authors],
)

function cleanArticleHtml(html: string | null): string | null {
  if (!html) return null

  let cleaned = html
    .replace(
      /<(h[1-6]|p|div)([^>]*)>\s*(?:#{1,6}\s*)?(?:النقاط\s+الجوهرية\s+في\s+هذا\s+التحليل|Key\s+Analytical\s+Takeaways)\s*<\/\1>/giu,
      '',
    )
    .replace(/<(h[1-6]|p|div|strong|b)([^>]*)>\s*#{1,6}\s*([^<]*)<\/\1>/giu, '')
    .replace(/&nbsp;/giu, ' ')
    .replace(/<br\s*\/?>/giu, '')

  for (let pass = 0; pass < 4; pass++) {
    cleaned = cleaned
      .replace(/<(p|div|li|h[1-6]|blockquote|section|article)([^>]*)>\s*<\/\1>/giu, '')
      .replace(/<(p|div|li|h[1-6]|blockquote|section|article)([^>]*)>\s*(?:&zeroWidthSpace;|&#8203;)\s*<\/\1>/giu, '')
  }

  return cleaned.trim() || null
}

export const getArticleBySlug = cachedQuery(
  async (slug: string, locale: Locale) => {
  const candidates = new Set<string>()
  let candidate = String(slug).trim().replace(/^\/+|\/+$/g, '')
  candidates.add(candidate)
  candidates.add(candidate.normalize('NFC'))
  candidates.add(candidate.normalize('NFKC'))

  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const decoded = decodeURIComponent(candidate)
      if (!decoded || decoded === candidate) break
      candidate = decoded.trim().replace(/^\/+|\/+$/g, '')
      candidates.add(candidate)
      candidates.add(candidate.normalize('NFC'))
      candidates.add(candidate.normalize('NFKC'))
    } catch {
      break
    }
  }

  const translation = await prisma.articleTranslation.findFirst({
    where: {
      slug: { in: [...candidates].filter(Boolean) },
      locale,
      status: 'PUBLISHED',
    },
    include: {
      article: {
        include: {
          _count: { select: { articleViews: true } },
          author: {
            include: { translations: true },
          },
          categories: {
            include: {
              category: {
                include: { translations: { where: { locale } } },
              },
            },
          },
          tags: {
            include: { tag: true },
          },
        },
      },
    },
  })

  if (!translation) return null

  const a = translation.article

  return {
    id: a.id,
    status: a.status,
    featuredImage: a.featuredImage,
    viewCount: a._count.articleViews,
    readingTime: a.readingTime,
    isFeatured: a.isFeatured,
    isBreaking: a.isBreaking,
    publishedAt: a.publishedAt?.toISOString() ?? null,
    author: a.author
      ? {
          id: a.author.id,
          slug: a.author.slug,
          nameAr: a.author.translations.find(t => t.locale === 'ar')?.name ?? '',
          nameEn: a.author.translations.find(t => t.locale === 'en')?.name ?? '',
          avatarUrl: a.author.avatarUrl,
          bio:
            a.author.translations.find(t => t.locale === locale)?.bio ??
            a.author.translations.find(t => t.locale === 'ar')?.bio ??
            null,
        }
      : null,
    translation: {
      locale,
      title: translation.title,
      slug: translation.slug,
      excerpt: translation.excerpt,
      contentHtml:
        cleanArticleHtml(translation.contentHtml) ??
        renderArticleContent(translation.content),
      seoTitle: translation.seoTitle,
      seoDesc: translation.seoDesc,
      seoKeywords: translation.seoKeywords,
    },
    categories: a.categories.map((ac) => ({
      id: ac.category.id,
      slug: ac.category.slug,
      name: ac.category.translations[0]?.name ?? ac.category.slug,
    })),
    tags: a.tags.map((at) => ({
      id: at.tag.id,
      slug: at.tag.slug,
      name: locale === 'ar' ? at.tag.nameAr : at.tag.nameEn,
    })),
  }
},
  ['article-by-slug'],
  [CACHE_TAGS.articles, CACHE_TAGS.categories, CACHE_TAGS.authors, CACHE_TAGS.tags],
)

export const getBreakingNews = cachedQuery(
  async (locale: Locale) => {
    const articles = await prisma.article.findMany({
      where: { isBreaking: true, status: 'PUBLISHED', deletedAt: null },
      orderBy: [
        { publishedAt: { sort: 'desc', nulls: 'last' } },
        { createdAt: 'desc' },
      ],
      take: 10,
      include: { translations: { where: { locale } } },
    })
    return articles
      .map((article) => {
        const t = article.translations[0]
        return {
          id: article.id,
          title: t?.title ?? '',
          slug: t?.slug ?? '',
        }
      })
      .filter((article) => article.title && article.slug)
  },
  ['breaking-news'],
  [CACHE_TAGS.articles],
)

export async function getFeaturedArticles(locale: Locale, limit = 5) {
  const result = await getArticles({
    locale,
    isFeatured: true,
    pageSize: limit,
  })
  return result.items
}

export const getArticlesByIds = cachedQuery(
  async (locale: Locale, ids: string[]) => {
    if (!ids.length) return []
    const articles = await prisma.article.findMany({
      where: {
        id: { in: ids },
        status: 'PUBLISHED',
        deletedAt: null,
        translations: { some: { locale, status: 'PUBLISHED' } },
      },
      include: {
        _count: { select: { articleViews: true } },
        translations: { where: { locale } },
        author: {
          include: { translations: { where: { locale } } },
        },
        categories: {
          include: {
            category: {
              include: { translations: { where: { locale } } },
            },
          },
        },
      },
    })
    const byId = new Map(articles.map((article) => [article.id, article]))
    return ids
      .map((id) => byId.get(id))
      .filter((article): article is NonNullable<typeof article> => Boolean(article))
      .map((a) => {
        const t = a.translations[0]
        return {
          id: a.id,
          status: a.status,
          featuredImage: a.featuredImage,
          viewCount: a._count.articleViews,
          readingTime: a.readingTime,
          isFeatured: a.isFeatured,
          isBreaking: a.isBreaking,
          publishedAt: a.publishedAt?.toISOString() ?? null,
          author: a.author
            ? {
                id: a.author.id,
                slug: a.author.slug,
                nameAr: a.author.translations.find((t) => t.locale === 'ar')?.name ?? '',
                nameEn: a.author.translations.find((t) => t.locale === 'en')?.name ?? '',
                avatarUrl: a.author.avatarUrl,
                bio:
                  a.author.translations.find((t) => t.locale === locale)?.bio ??
                  a.author.translations.find((t) => t.locale === 'ar')?.bio ??
                  null,
              }
            : null,
          translation: {
            locale,
            title: t?.title ?? '',
            slug: t?.slug ?? '',
            excerpt: t?.excerpt ?? null,
          },
          categories: a.categories.map((ac) => ({
            id: ac.category.id,
            slug: ac.category.slug,
            name: ac.category.translations[0]?.name ?? ac.category.slug,
          })),
        }
      })
  },
  ['articles-by-ids'],
  [CACHE_TAGS.articles, CACHE_TAGS.categories, CACHE_TAGS.authors],
)
