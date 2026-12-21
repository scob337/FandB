import { type NextRequest } from 'next/server'
import { z } from 'zod'
import { requireAuth, requirePermission } from '@/lib/auth'
import prisma from '@/lib/db'
import { apiFailure, apiSuccess, handleApiError } from '@/lib/server/api-response'
import { CACHE_TAGS, revalidateCacheTags } from '@/lib/cache'
import { mediaUrlSchema } from '@/lib/media-url'

const CreateEventSchema = z.object({
  slug: z.string().trim().min(2),
  titleAr: z.string().trim().min(1),
  titleEn: z.string().trim().min(1).optional(),
  descriptionAr: z.string().optional(),
  descriptionEn: z.string().optional(),
  imageUrl: mediaUrlSchema.optional(),
  startsAt: z.string().datetime(),
  endsAt: z.string().datetime().optional(),
  location: z.string().optional(),
  isOnline: z.boolean().default(false),
  isPublished: z.boolean().default(true),
}).refine(
  ({ startsAt, endsAt }) => !endsAt || new Date(endsAt) >= new Date(startsAt),
  { path: ['endsAt'], message: 'يجب أن يكون وقت الانتهاء بعد وقت البداية' },
)

export async function POST(request: NextRequest) {
  try {
    const user = await requireAuth()
    requirePermission(user, 'events.manage')

    const parsed = CreateEventSchema.safeParse(await request.json())
    if (!parsed.success) {
      return apiFailure(400, 'VALIDATION_ERROR', 'بيانات الفعالية غير صحيحة', parsed.error.flatten())
    }

    const data = parsed.data
    const event = await prisma.event.create({
      data: {
        slug: data.slug,
        imageUrl: data.imageUrl,
        startsAt: new Date(data.startsAt),
        endsAt: data.endsAt ? new Date(data.endsAt) : null,
        location: data.location,
        isOnline: data.isOnline,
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

    revalidateCacheTags(CACHE_TAGS.events)
    return apiSuccess(event, 201)
  } catch (error) {
    if (typeof error === 'object' && error !== null && 'code' in error && error.code === 'P2002') {
      return apiFailure(409, 'CONFLICT', 'الرابط المختصر مستخدم بالفعل')
    }
    return handleApiError(error)
  }
}
