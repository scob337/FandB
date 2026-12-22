import { type NextRequest } from 'next/server'
import { z } from 'zod'
import {
  requireAuth,
  requireCategoryAccess,
  requireGeneralVideoAccess,
  requirePermission,
} from '@/lib/auth'
import prisma from '@/lib/db'
import { apiFailure, apiSuccess, handleApiError } from '@/lib/server/api-response'
import { mediaUrlSchema } from '@/lib/media-url'
import { CACHE_TAGS, revalidateCacheTags } from '@/lib/cache'

const videoUrlSchema = z.string().trim().min(1).refine((value) => {
  if (value.startsWith('/uploads/') && !value.startsWith('//')) return true
  try {
    return new URL(value).protocol === 'https:'
  } catch {
    return false
  }
}, 'Video links must use https or a local uploads path')

const UpdateVideoSchema = z.object({
  titleAr: z.string().trim().min(1),
  titleEn: z.string().trim().min(1).nullable().optional(),
  descriptionAr: z.string().nullable().optional(),
  descriptionEn: z.string().nullable().optional(),
  youtubeId: z.string().trim().min(1).nullable().optional(),
  embedUrl: videoUrlSchema.nullable().optional(),
  thumbnailUrl: mediaUrlSchema.nullable().optional(),
  duration: z.number().int().positive().nullable().optional(),
  categoryId: z.string().uuid().nullable().optional(),
  articleId: z.string().uuid().nullable().optional(),
  isFeatured: z.boolean().optional(),
  isPublished: z.boolean().optional(),
}).strict()
  .refine((video) => !(video.categoryId && video.articleId), {
    message: 'A video may be linked to a category or article, not both',
  })

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const user = await requireAuth()
    requirePermission(user, 'videos.manage')
    const { id } = await params
    const video = await prisma.video.findUnique({
      where: { id },
      include: {
        translations: true,
        category: { include: { translations: { where: { locale: 'ar' } } } },
        article: { include: { translations: { where: { locale: 'ar' } } } },
      },
    })
    if (!video) return apiFailure(404, 'NOT_FOUND', 'الفيديو غير موجود')
    if (video.categoryId) requireCategoryAccess(user, [video.categoryId])
    else if (video.articleId) {
      const article = await prisma.article.findUnique({
        where: { id: video.articleId },
        select: { categories: { select: { categoryId: true } } },
      })
      requireCategoryAccess(user, article?.categories.map(({ categoryId }) => categoryId) ?? [])
    } else {
      requireGeneralVideoAccess(user)
    }
    return apiSuccess(video)
  } catch (error) {
    return handleApiError(error)
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const user = await requireAuth()
    requirePermission(user, 'videos.manage')

    const parsed = UpdateVideoSchema.safeParse(await request.json())
    if (!parsed.success) {
      return apiFailure(400, 'VALIDATION_ERROR', 'بيانات الفيديو غير صحيحة', parsed.error.flatten())
    }

    const { id } = await params
    const data = parsed.data
    const existing = await prisma.video.findUnique({
      where: { id },
      select: {
        categoryId: true,
        articleId: true,
        article: { select: { categories: { select: { categoryId: true } } } },
      },
    })
    if (!existing) return apiFailure(404, 'NOT_FOUND', 'الفيديو غير موجود')
    if (existing.categoryId) requireCategoryAccess(user, [existing.categoryId])
    else if (existing.articleId) {
      requireCategoryAccess(
        user,
        existing.article?.categories.map(({ categoryId }) => categoryId) ?? [],
      )
    } else {
      requireGeneralVideoAccess(user)
    }
    const categoryId =
      data.categoryId !== undefined ? data.categoryId : existing.categoryId
    const articleId =
      data.articleId !== undefined ? data.articleId : existing.articleId
    if (categoryId && articleId) {
      return apiFailure(400, 'INVALID_VIDEO_LINK', 'اختر قسماً أو مقالاً، وليس كليهما')
    }
    if (categoryId) {
      const category = await prisma.category.findFirst({
        where: { id: categoryId, isActive: true },
        select: { id: true },
      })
      if (!category) return apiFailure(400, 'INVALID_CATEGORY', 'القسم المحدد غير متاح')
      requireCategoryAccess(user, [category.id])
    }
    if (articleId) {
      const article = await prisma.article.findFirst({
        where: { id: articleId, deletedAt: null },
        select: { categories: { select: { categoryId: true } } },
      })
      if (!article) return apiFailure(400, 'INVALID_ARTICLE', 'المقال المحدد غير متاح')
      requireCategoryAccess(user, article.categories.map(({ categoryId }) => categoryId))
    }
    if (!categoryId && !articleId) requireGeneralVideoAccess(user)
    const video = await prisma.$transaction(async (tx) => {
      await tx.video.update({
        where: { id },
        data: {
          ...(data.categoryId !== undefined && { categoryId: data.categoryId }),
          ...(data.articleId !== undefined && { articleId: data.articleId }),
          ...(data.youtubeId !== undefined && { youtubeId: data.youtubeId }),
          ...(data.embedUrl !== undefined && { embedUrl: data.embedUrl }),
          ...(data.thumbnailUrl !== undefined && { thumbnailUrl: data.thumbnailUrl }),
          ...(data.duration !== undefined && { duration: data.duration }),
          ...(data.isFeatured !== undefined && { isFeatured: data.isFeatured }),
          ...(data.isPublished !== undefined && { isPublished: data.isPublished }),
        },
      })

      await tx.videoTranslation.upsert({
        where: { videoId_locale: { videoId: id, locale: 'ar' } },
        update: {
          title: data.titleAr,
          ...(data.descriptionAr !== undefined && { description: data.descriptionAr }),
        },
        create: {
          videoId: id,
          locale: 'ar',
          title: data.titleAr,
          description: data.descriptionAr ?? null,
        },
      })

      if (data.titleEn) {
        await tx.videoTranslation.upsert({
          where: { videoId_locale: { videoId: id, locale: 'en' } },
          update: {
            title: data.titleEn,
            ...(data.descriptionEn !== undefined && { description: data.descriptionEn }),
          },
          create: {
            videoId: id,
            locale: 'en',
            title: data.titleEn,
            description: data.descriptionEn ?? null,
          },
        })
      } else if (data.titleEn === null) {
        await tx.videoTranslation.deleteMany({ where: { videoId: id, locale: 'en' } })
      }

      return tx.video.findUniqueOrThrow({
        where: { id },
        include: { translations: true },
      })
    })

    revalidateCacheTags(CACHE_TAGS.videos)
    return apiSuccess(video)
  } catch (error) {
    return handleApiError(error)
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const user = await requireAuth()
    requirePermission(user, 'videos.manage')
    const { id } = await params
    const video = await prisma.video.findUnique({
      where: { id },
      select: {
        categoryId: true,
        articleId: true,
        article: { select: { categories: { select: { categoryId: true } } } },
      },
    })
    if (!video) return apiFailure(404, 'NOT_FOUND', 'الفيديو غير موجود')
    if (video.categoryId) requireCategoryAccess(user, [video.categoryId])
    else if (video.articleId) {
      requireCategoryAccess(
        user,
        video.article?.categories.map(({ categoryId }) => categoryId) ?? [],
      )
    } else {
      requireGeneralVideoAccess(user)
    }
    await prisma.video.delete({ where: { id } })
    revalidateCacheTags(CACHE_TAGS.videos)
    return apiSuccess({ deleted: true })
  } catch (error) {
    return handleApiError(error)
  }
}
