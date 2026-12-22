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
import { CACHE_TAGS, revalidateCacheTags } from '@/lib/cache'
import { mediaUrlSchema } from '@/lib/media-url'
import { uniqueSlug } from '@/lib/slug'

const videoUrlSchema = z.string().trim().min(1).refine((value) => {
  if (value.startsWith('/uploads/') && !value.startsWith('//')) return true
  try {
    return new URL(value).protocol === 'https:'
  } catch {
    return false
  }
}, 'Video links must use https or a local uploads path')

const CreateVideoSchema = z.object({
  titleAr: z.string().trim().min(1),
  titleEn: z.string().trim().min(1).optional(),
  descriptionAr: z.string().optional(),
  descriptionEn: z.string().optional(),
  youtubeId: z.string().optional(),
  embedUrl: videoUrlSchema.optional(),
  thumbnailUrl: mediaUrlSchema.optional(),
  duration: z.number().int().positive().optional(),
  categoryId: z.string().uuid().nullable().optional(),
  articleId: z.string().uuid().nullable().optional(),
  isFeatured: z.boolean().default(false),
  isPublished: z.boolean().default(false),
}).refine((video) => !(video.categoryId && video.articleId), {
  message: 'A video may be linked to a category or article, not both',
})

export async function GET() {
  try {
    const user = await requireAuth()
    requirePermission(user, 'videos.manage')
    const hasGlobalVideoAccess =
      user.permissions.includes('*') || user.permissions.includes('videos.manage_general')
    const scope = user.permissions.includes('*')
      ? undefined
      : {
          OR: [
            { categoryId: { in: user.categoryIds } },
            {
              article: {
                categories: { some: { categoryId: { in: user.categoryIds } } },
              },
            },
            ...(hasGlobalVideoAccess
              ? [{ categoryId: null, articleId: null }]
              : []),
          ],
        }
    const videos = await prisma.video.findMany({
      where: scope,
      orderBy: [{ isFeatured: 'desc' }, { createdAt: 'desc' }],
      include: {
        translations: true,
        category: { include: { translations: { where: { locale: 'ar' } } } },
        article: { include: { translations: { where: { locale: 'ar' } } } },
      },
    })
    return apiSuccess(videos)
  } catch (error) {
    return handleApiError(error)
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await requireAuth()
    requirePermission(user, 'videos.manage')

    const parsed = CreateVideoSchema.safeParse(await request.json())
    if (!parsed.success) {
      return apiFailure(400, 'VALIDATION_ERROR', 'بيانات الفيديو غير صحيحة', parsed.error.flatten())
    }

    const data = parsed.data
    if (data.categoryId) {
      const category = await prisma.category.findFirst({
        where: { id: data.categoryId, isActive: true },
        select: { id: true },
      })
      if (!category) return apiFailure(400, 'INVALID_CATEGORY', 'القسم المحدد غير متاح')
      requireCategoryAccess(user, [category.id])
    }
    if (data.articleId) {
      const article = await prisma.article.findFirst({
        where: { id: data.articleId, deletedAt: null },
        select: { categories: { select: { categoryId: true } } },
      })
      if (!article) return apiFailure(400, 'INVALID_ARTICLE', 'المقال المحدد غير متاح')
      requireCategoryAccess(user, article.categories.map(({ categoryId }) => categoryId))
    }
    if (!data.categoryId && !data.articleId) {
      requireGeneralVideoAccess(user)
    }
    const slug = await uniqueSlug(data.titleAr || data.titleEn || 'video', async (candidate) =>
      Boolean(await prisma.video.findUnique({ where: { slug: candidate }, select: { id: true } })),
    )
    const video = await prisma.video.create({
      data: {
        slug,
        categoryId: data.categoryId,
        articleId: data.articleId,
        youtubeId: data.youtubeId,
        embedUrl: data.embedUrl,
        thumbnailUrl: data.thumbnailUrl,
        duration: data.duration,
        isFeatured: data.isFeatured,
        isPublished: data.isPublished,
        translations: {
          create: [
            { locale: 'ar', title: data.titleAr, description: data.descriptionAr },
            ...(data.titleEn ? [{ locale: 'en' as const, title: data.titleEn, description: data.descriptionEn }] : []),
          ],
        },
      },
      include: { translations: true },
    })

    revalidateCacheTags(CACHE_TAGS.videos)
    return apiSuccess(video, 201)
  } catch (error) {
    if (typeof error === 'object' && error !== null && 'code' in error && error.code === 'P2002') {
      return apiFailure(409, 'CONFLICT', 'الرابط المختصر مستخدم بالفعل')
    }
    return handleApiError(error)
  }
}
