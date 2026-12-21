import 'server-only'
import prisma from '@/lib/db'
import type { Locale } from '@/lib/types'
import { CACHE_TAGS, cachedQuery } from '@/lib/cache'

export const getAuthorBySlug = cachedQuery(
  async (slug: string, locale: Locale) => {
  const author = await prisma.author.findUnique({
    where: { slug },
    include: {
      translations: { where: { locale } },
      articles: {
        where: { status: 'PUBLISHED', deletedAt: null },
        orderBy: { publishedAt: 'desc' },
        take: 12,
        include: {
          translations: { where: { locale } },
          categories: {
            include: { category: { include: { translations: { where: { locale } } } } },
          },
        },
      },
    },
  })

  if (!author) return null

  const t = author.translations[0]
  return {
    id: author.id,
    slug: author.slug,
    avatarUrl: author.avatarUrl,
    name: t?.name ?? author.slug,
    bio: t?.bio ?? null,
    title: t?.title ?? null,
    twitterUrl: author.twitterUrl,
    linkedinUrl: author.linkedinUrl,
    articles: author.articles.map((a) => {
      const at = a.translations[0]
      return {
        id: a.id,
        featuredImage: a.featuredImage,
        readingTime: a.readingTime,
        publishedAt: a.publishedAt?.toISOString() ?? null,
        translation: {
          title: at?.title ?? '',
          slug: at?.slug ?? '',
          excerpt: at?.excerpt ?? null,
        },
        categories: a.categories.map((ac) => ({
          id: ac.category.id,
          slug: ac.category.slug,
          name: ac.category.translations[0]?.name ?? ac.category.slug,
        })),
      }
    }),
  }
},
  ['author-by-slug'],
  [CACHE_TAGS.authors, CACHE_TAGS.articles, CACHE_TAGS.categories],
)

export const getAuthors = cachedQuery(
  async (locale: Locale, limit: number = 20) => {
    const authors = await prisma.author.findMany({
      where: { isActive: true },
      take: limit,
      include: {
        translations: { where: { locale } },
        _count: { select: { articles: true } },
      },
    })

    return authors.map((a) => ({
      id: a.id,
      slug: a.slug,
      avatarUrl: a.avatarUrl,
      name: a.translations[0]?.name ?? a.slug,
      bio: a.translations[0]?.bio ?? null,
      title: a.translations[0]?.title ?? null,
      articleCount: a._count.articles,
    }))
  },
  ['public-authors'],
  [CACHE_TAGS.authors, CACHE_TAGS.articles],
)
