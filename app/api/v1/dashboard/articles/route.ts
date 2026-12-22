// Dashboard articles CRUD API
import { type NextRequest } from 'next/server'
import { z } from 'zod'
import type { Prisma } from '@prisma/client'
import { requireAuth, requireCategoryAccess, requirePermission } from '@/lib/auth'
import prisma from '@/lib/db'
import { apiSuccess, apiFailure, handleApiError } from '@/lib/server/api-response'
import { mediaUrlSchema } from '@/lib/media-url'
import { renderArticleContent } from '@/lib/article-content'
import { CACHE_TAGS, revalidateCacheTags } from '@/lib/cache'
import { uniqueSlug } from '@/lib/slug'

const TranslationSchema = z.object({
  locale: z.enum(['ar', 'en']),
  title: z.string().min(1),
  excerpt: z.string().optional(),
  content: z.unknown(),
  seoTitle: z.string().optional(),
  seoDesc: z.string().optional(),
})

const ArticleStatusSchema = z.enum([
  'DRAFT',
  'PENDING_REVIEW',
  'APPROVED',
  'REJECTED',
  'SCHEDULED',
  'PUBLISHED',
  'ARCHIVED',
])

const CreateArticleSchema = z.object({
  status: ArticleStatusSchema.optional(),
  isFeatured: z.boolean().default(false),
  isBreaking: z.boolean().default(false),
  featuredImage: mediaUrlSchema.nullable().optional(),
  categoryIds: z.string().uuid().array().optional(),
  authorId: z.string().uuid().nullable().optional(),
  scheduledAt: z.string().datetime().nullable().optional(),
  translations: z.array(TranslationSchema).min(1),
})

export async function POST(req: NextRequest) {
  try {
    const user = await requireAuth()
    requirePermission(user, 'articles.create')

    const parsed = CreateArticleSchema.safeParse(await req.json())
    if (!parsed.success) {
      return apiFailure(400, 'VALIDATION_ERROR', 'Invalid article data', parsed.error.flatten())
    }
    const data = parsed.data
    const canPublish =
      user.permissions.includes('*') || user.permissions.includes('articles.publish')
    const status = canPublish ? (data.status ?? 'DRAFT') : 'PENDING_REVIEW'
    const canSchedule =
      user.permissions.includes('*') || user.permissions.includes('articles.schedule')

    if (status === 'SCHEDULED') {
      if (!canSchedule) {
        return apiFailure(403, 'FORBIDDEN', 'You cannot schedule articles')
      }
      if (!data.scheduledAt) {
        return apiFailure(400, 'SCHEDULED_AT_REQUIRED', 'حدد تاريخ النشر المجدول.')
      }
    }

    if ((status === 'PUBLISHED' || status === 'SCHEDULED') && !data.authorId) {
      return apiFailure(400, 'AUTHOR_REQUIRED', 'اختر اسم الكاتب الذي سيظهر على المقال قبل النشر.')
    }

    const categoryIds = [...new Set(data.categoryIds ?? [])]
    requireCategoryAccess(user, categoryIds)
    if (categoryIds.length > 0) {
      const activeCategoryCount = await prisma.category.count({
        where: { id: { in: categoryIds }, isActive: true },
      })
      if (activeCategoryCount !== categoryIds.length) {
        return apiFailure(400, 'INVALID_CATEGORIES', 'One or more selected categories are unavailable')
      }
    }

    if (data.authorId) {
      const author = await prisma.author.findFirst({
        where: { id: data.authorId, isActive: true },
        select: { id: true },
      })
      if (!author) {
        return apiFailure(400, 'INVALID_AUTHOR', 'الكاتب المحدد غير متاح')
      }
    }

    const article = await prisma.$transaction(async (tx) => {
      const a = await tx.article.create({
        data: {
          status,
          isFeatured: data.isFeatured,
          isBreaking: data.isBreaking,
          featuredImage: data.featuredImage ?? null,
          userId: user.id,
          authorId: data.authorId ?? null,
          scheduledAt: status === 'SCHEDULED' && data.scheduledAt ? new Date(data.scheduledAt) : null,
          publishedAt: status === 'PUBLISHED' ? new Date() : null,
        },
      })

      const translationsResults = await Promise.allSettled(
        data.translations.map(async (t) => {
          const slug = await uniqueSlug(t.title, async (candidate) =>
            Boolean(await tx.articleTranslation.findUnique({
              where: { locale_slug: { locale: t.locale, slug: candidate } },
              select: { id: true },
            })),
          )
          return tx.articleTranslation.create({
            data: {
              articleId: a.id,
              locale: t.locale,
              title: t.title,
              slug,
              excerpt: t.excerpt ?? null,
              content: t.content as Prisma.InputJsonValue,
              contentHtml: renderArticleContent(t.content),
              seoTitle: t.seoTitle ?? null,
              seoDesc: t.seoDesc ?? null,
              status,
            },
          })
        }),
      )
      const rejectedTranslation = translationsResults.find(
        (result) => result.status === 'rejected',
      )
      if (rejectedTranslation?.status === 'rejected') {
        throw rejectedTranslation.reason
      }

      if (categoryIds.length) {
        await tx.articleCategory.createMany({
          data: categoryIds.map((cid) => ({ articleId: a.id, categoryId: cid })),
          skipDuplicates: true,
        })
      }

      return a
    })

    revalidateCacheTags(CACHE_TAGS.articles, CACHE_TAGS.categories, CACHE_TAGS.authors, CACHE_TAGS.tags, CACHE_TAGS.activity)
    return apiSuccess({ id: article.id }, { status: 201 })
  } catch (err) {
    return handleApiError(err)
  }
}

export async function GET(req: NextRequest) {
  try {
    const user = await requireAuth()
    requirePermission(user, 'articles.read')

    const page = Number(req.nextUrl.searchParams.get('page') ?? 1)
    const pageSize = 20
    const skip = (page - 1) * pageSize

    const where: Prisma.ArticleWhereInput = {
      deletedAt: null,
      ...(user.permissions.includes('*')
        ? {}
        : { categories: { some: { categoryId: { in: user.categoryIds } } } }),
    }
    const [itemsResult, totalResult] = await Promise.allSettled([
      prisma.article.findMany({
        where,
        skip,
        take: pageSize,
        orderBy: { updatedAt: 'desc' },
        include: {
          translations: { where: { locale: 'ar' } },
          user: { select: { name: true } },
        },
      }),
      prisma.article.count({ where }),
    ])
    if (itemsResult.status === 'rejected') throw itemsResult.reason
    if (totalResult.status === 'rejected') throw totalResult.reason
    const items = itemsResult.value
    const total = totalResult.value

    return apiSuccess({ items, total, page, pageSize })
  } catch (err) {
    return handleApiError(err)
  }
}
