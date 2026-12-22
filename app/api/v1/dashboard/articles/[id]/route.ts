// PATCH/DELETE /api/v1/dashboard/articles/[id]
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

const UpdateSchema = z.object({
  status: z.enum([
    'DRAFT',
    'PENDING_REVIEW',
    'APPROVED',
    'REJECTED',
    'SCHEDULED',
    'PUBLISHED',
    'ARCHIVED',
  ]).optional(),
  isFeatured: z.boolean().optional(),
  isBreaking: z.boolean().optional(),
  featuredImage: mediaUrlSchema.nullable().optional(),
  categoryIds: z.string().uuid().array().optional(),
  authorId: z.string().uuid().nullable().optional(),
  scheduledAt: z.string().datetime().nullable().optional(),
  translations: z.array(z.object({
    locale: z.enum(['ar', 'en']),
    title: z.string().min(1).optional(),
    excerpt: z.string().optional(),
    content: z.unknown().optional(),
    seoTitle: z.string().optional(),
    seoDesc: z.string().optional(),
  })).optional(),
}).strict()

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireAuth()
    const canEdit =
      user.permissions.includes('*') || user.permissions.includes('articles.edit')
    const canReview =
      user.permissions.includes('*') || user.permissions.includes('articles.review')
    const canPublish =
      user.permissions.includes('*') || user.permissions.includes('articles.publish')

    const { id } = await params
    const parsed = UpdateSchema.safeParse(await req.json())
    if (!parsed.success) {
      return apiFailure(400, 'VALIDATION_ERROR', 'Invalid article data', parsed.error.flatten())
    }
    const data = parsed.data
    const existing = await prisma.article.findFirst({
      where: { id, deletedAt: null },
      select: {
        authorId: true,
        publishedAt: true,
        categories: { select: { categoryId: true } },
      },
    })
    if (!existing) {
      return apiFailure(404, 'NOT_FOUND', 'Article not found')
    }
    requireCategoryAccess(
      user,
      data.categoryIds ?? existing.categories.map(({ categoryId }) => categoryId),
    )

    if (!canEdit) {
      const keys = Object.keys(data)
      if (
        !canReview ||
        keys.length !== 1 ||
        keys[0] !== 'status' ||
        !['APPROVED', 'REJECTED'].includes(data.status ?? '')
      ) {
        return apiFailure(403, 'FORBIDDEN', 'You can only review articles')
      }

      const reviewed = await prisma.$transaction(async (tx) => {
        const result = await tx.article.updateMany({
          where: { id, deletedAt: null, status: 'PENDING_REVIEW' },
          data: { status: data.status! },
        })
        if (result.count === 0) return false

        await tx.articleTranslation.updateMany({
          where: { articleId: id },
          data: { status: data.status! },
        })
        return true
      })
      if (!reviewed) {
        return apiFailure(409, 'ARTICLE_NOT_PENDING_REVIEW', 'This article is not awaiting review')
      }
      revalidateCacheTags(CACHE_TAGS.articles, CACHE_TAGS.categories, CACHE_TAGS.authors, CACHE_TAGS.tags, CACHE_TAGS.activity)
    return apiSuccess({ id })
    }

    const status = canPublish ? data.status : 'PENDING_REVIEW'
    const canSchedule =
      user.permissions.includes('*') || user.permissions.includes('articles.schedule')

    if (status === 'SCHEDULED' && !canSchedule) {
      return apiFailure(403, 'FORBIDDEN', 'You cannot schedule articles')
    }
    if (status === 'SCHEDULED' && !data.scheduledAt) {
      return apiFailure(400, 'SCHEDULED_AT_REQUIRED', 'حدد تاريخ النشر المجدول.')
    }

    if (
      (status === 'PUBLISHED' || status === 'SCHEDULED') &&
      !(data.authorId !== undefined ? data.authorId : existing.authorId)
    ) {
      return apiFailure(400, 'AUTHOR_REQUIRED', 'اختر اسم الكاتب الذي سيظهر على المقال قبل النشر.')
    }

    const categoryIds = data.categoryIds
      ? [...new Set(data.categoryIds)]
      : undefined

    if (data.authorId) {
      const author = await prisma.author.findFirst({
        where: { id: data.authorId, isActive: true },
        select: { id: true },
      })
      if (!author) {
        return apiFailure(400, 'INVALID_AUTHOR', 'الكاتب المحدد غير متاح')
      }
    }

    if (categoryIds && categoryIds.length > 0) {
      const activeCategoryCount = await prisma.category.count({
        where: { id: { in: categoryIds }, isActive: true },
      })
      if (activeCategoryCount !== categoryIds.length) {
        return apiFailure(400, 'INVALID_CATEGORIES', 'One or more selected categories are unavailable')
      }
    }

    await prisma.$transaction(async (tx) => {
      await tx.article.update({
        where: { id, deletedAt: null },
        data: {
          ...(status && { status }),
          ...(data.isFeatured !== undefined && { isFeatured: data.isFeatured }),
          ...(data.isBreaking !== undefined && { isBreaking: data.isBreaking }),
          ...(data.featuredImage !== undefined && { featuredImage: data.featuredImage }),
          ...(data.authorId !== undefined && { authorId: data.authorId }),
          ...(data.scheduledAt !== undefined && {
            scheduledAt: data.scheduledAt ? new Date(data.scheduledAt) : null,
          }),
          ...(status === 'PUBLISHED' && !existing.publishedAt && { publishedAt: new Date() }),
        },
      })

      if (categoryIds) {
        await tx.articleCategory.deleteMany({ where: { articleId: id } })
        if (categoryIds.length > 0) {
          await tx.articleCategory.createMany({
            data: categoryIds.map((categoryId) => ({ articleId: id, categoryId })),
          })
        }
      }

      if (status) {
        await tx.articleTranslation.updateMany({
          where: { articleId: id },
          data: { status },
        })
      }

      if (data.translations) {
        for (const t of data.translations) {
          const slug = await uniqueSlug(t.title ?? 'article', async (candidate) =>
            Boolean(await tx.articleTranslation.findUnique({
              where: { locale_slug: { locale: t.locale, slug: candidate } },
              select: { id: true },
            })),
          )
          await tx.articleTranslation.upsert({
            where: { articleId_locale: { articleId: id, locale: t.locale } },
            update: {
              ...(t.title && { title: t.title }),
              ...(t.excerpt !== undefined && { excerpt: t.excerpt }),
              ...(t.content !== undefined && { content: t.content as Prisma.InputJsonValue }),
              ...(t.content !== undefined && { contentHtml: renderArticleContent(t.content) }),
              ...(t.seoTitle !== undefined && { seoTitle: t.seoTitle }),
              ...(t.seoDesc !== undefined && { seoDesc: t.seoDesc }),
              ...(status && { status }),
            },
            create: {
              articleId: id,
              locale: t.locale,
              title: t.title ?? '',
              slug,
              excerpt: t.excerpt ?? null,
              content: (t.content ?? { type: 'doc', content: [] }) as Prisma.InputJsonValue,
              contentHtml: renderArticleContent(t.content),
              status: status ?? 'DRAFT',
            },
          })
        }
      }
    })

    revalidateCacheTags(CACHE_TAGS.articles, CACHE_TAGS.categories, CACHE_TAGS.authors, CACHE_TAGS.tags, CACHE_TAGS.activity)
    return apiSuccess({ id })
  } catch (err) {
    return handleApiError(err)
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireAuth()
    requirePermission(user, 'articles.delete')

    const { id } = await params
    const article = await prisma.article.findFirst({
      where: { id, deletedAt: null },
      select: { categories: { select: { categoryId: true } } },
    })
    if (!article) return apiFailure(404, 'NOT_FOUND', 'Article not found')
    requireCategoryAccess(user, article.categories.map(({ categoryId }) => categoryId))
    await prisma.article.update({
      where: { id },
      data: { deletedAt: new Date() },
    })

    revalidateCacheTags(CACHE_TAGS.articles, CACHE_TAGS.categories, CACHE_TAGS.authors, CACHE_TAGS.tags, CACHE_TAGS.activity)
    return apiSuccess({ ok: true })
  } catch (err) {
    return handleApiError(err)
  }
}
