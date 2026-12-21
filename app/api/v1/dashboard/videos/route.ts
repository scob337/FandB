import { type NextRequest } from 'next/server'
import { z } from 'zod'
import { requireAuth, requirePermission } from '@/lib/auth'
import prisma from '@/lib/db'
import { apiFailure, apiSuccess, handleApiError } from '@/lib/server/api-response'
import { CACHE_TAGS, revalidateCacheTags } from '@/lib/cache'
import { mediaUrlSchema } from '@/lib/media-url'

const CreateVideoSchema = z.object({
  slug: z.string().trim().min(2),
  titleAr: z.string().trim().min(1),
  titleEn: z.string().trim().min(1).optional(),
  descriptionAr: z.string().optional(),
  descriptionEn: z.string().optional(),
  youtubeId: z.string().optional(),
  embedUrl: z.string().url().optional(),
  thumbnailUrl: mediaUrlSchema.optional(),
  duration: z.number().int().positive().optional(),
  isPublished: z.boolean().default(false),
})

export async function POST(request: NextRequest) {
  try {
    const user = await requireAuth()
    requirePermission(user, 'videos.manage')

    const parsed = CreateVideoSchema.safeParse(await request.json())
    if (!parsed.success) {
      return apiFailure(400, 'VALIDATION_ERROR', 'بيانات الفيديو غير صحيحة', parsed.error.flatten())
    }

    const data = parsed.data
    const video = await prisma.video.create({
      data: {
        slug: data.slug,
        youtubeId: data.youtubeId,
        embedUrl: data.embedUrl,
        thumbnailUrl: data.thumbnailUrl,
        duration: data.duration,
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
