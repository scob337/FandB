import 'server-only'
import mockData from '@/src/demo/mock-data.json'
import type { ArticleDetail, ArticleListItem, CategoryItem, Locale, PaginatedResponse } from '@/lib/types'
import type { DemoArticle } from '@/src/demo/demoDataService'
import { getDemoArticles, getDemoCategoryBySlug, getDemoIssues } from '@/src/demo/demoDataService'

function toCategory(categoryId: string, locale: Locale) {
  const category = mockData.categories.find((item) => item.id === categoryId)
  return category
    ? {
        id: category.id,
        slug: category.slug[locale],
        name: category.name[locale],
      }
    : null
}

export function getDemoArticleList(locale: Locale, options: {
  categorySlug?: string
  search?: string
  isFeatured?: boolean
  isBreaking?: boolean
  page?: number
  pageSize?: number
} = {}): PaginatedResponse<ArticleListItem> {
  const page = options.page ?? 1
  const pageSize = options.pageSize ?? 12
  const articles = getDemoArticles({
    locale,
    categorySlug: options.categorySlug,
    featured: options.isFeatured,
    search: options.search,
  }).filter((article) => options.isBreaking === undefined || article.isBreaking === options.isBreaking)

  const items = articles.map((article): ArticleListItem => {
    const translation = article.translations[locale]
    return {
      id: article.id,
      status: 'PUBLISHED',
      featuredImage: article.featuredImage,
      viewCount: article.viewCount,
      readingTime: article.readingTime,
      isFeatured: article.isFeatured,
      isBreaking: article.isBreaking,
      publishedAt: article.publishedAt,
      author: {
        id: `demo-author-${article.author.name[locale]}`,
        slug: 'demo-contributor',
        nameAr: article.author.name.ar,
        nameEn: article.author.name.en,
        avatarUrl: null,
        bio: null,
      },
      translation: {
        locale,
        title: translation.title,
        slug: translation.slug,
        excerpt: translation.excerpt,
      },
      categories: article.categoryIds
        .map((categoryId) => toCategory(categoryId, locale))
        .filter((category): category is { id: string; slug: string; name: string } => category !== null),
    }
  })

  const start = (page - 1) * pageSize
  const paged = items.slice(start, start + pageSize)
  const totalPages = Math.ceil(items.length / pageSize)

  return {
    items: paged,
    pagination: {
      page,
      pageSize,
      total: items.length,
      totalPages,
      hasNext: page * pageSize < items.length,
      hasPrev: page > 1,
    },
  }
}

export function getDemoArticleDetail(slug: string, locale: Locale): ArticleDetail | null {
  const article = (mockData.articles as DemoArticle[]).find(
    (item) => item.status === 'PUBLISHED' && item.translations[locale].slug === slug,
  )
  if (!article) return null

  const list = getDemoArticleList(locale).items.find((item) => item.id === article.id)
  if (!list) return null
  const translation = article.translations[locale]

  return {
    ...list,
    author: list.author
      ? {
          ...list.author,
          bio: null,
        }
      : null,
    translation: {
      locale,
      title: translation.title,
      slug: translation.slug,
      excerpt: translation.excerpt,
      contentHtml: article.translations[locale].content
        .map((paragraph) => `<p>${paragraph}</p>`)
        .join(''),
      seoTitle: null,
      seoDesc: null,
      seoKeywords: null,
    },
    tags: [],
  }
}

export function getDemoCategory(slug: string, locale: Locale): CategoryItem | null {
  const category = getDemoCategoryBySlug(slug, locale)
  if (!category) return null
  return {
    id: category.id,
    slug: category.slug[locale],
    name: category.name[locale],
    description: category.description[locale],
    heroEyebrow: null,
    bannerImage: null,
    articleCount: getDemoArticleList(locale, { categorySlug: slug }).pagination.total,
  }
}

export function getDemoBreakingArticle(locale: Locale) {
  const article = getDemoArticles({ locale, featured: true }).find((item) => item.isBreaking)
  return article
    ? {
        id: article.id,
        title: article.translations[locale].title,
        slug: article.translations[locale].slug,
      }
    : null
}

export function getDemoMagazineIssues(locale: Locale) {
  return getDemoIssues(locale).map((issue) => ({
    id: issue.id,
    issueNumber: issue.issueNumber,
    publishedAt: issue.publishedAt,
    coverUrl: issue.coverUrl,
    pdfUrl: issue.pdfUrl,
    translations: [{ title: issue.translation.title, excerpt: issue.translation.excerpt }],
  }))
}
