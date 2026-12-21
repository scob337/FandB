import { type NextRequest } from 'next/server'
import { z } from 'zod'
import { requireAuth, requirePermission } from '@/lib/auth'
import prisma from '@/lib/db'
import { apiFailure, apiSuccess, handleApiError } from '@/lib/server/api-response'
import { mediaUrlSchema } from '@/lib/media-url'
import { CACHE_TAGS, revalidateCacheTags } from '@/lib/cache'

const UpdateEventSchema = z.object({
  slug: z.string().trim().min(2),
  titleAr: z.string().trim().min(1),
  titleEn: z.string().trim().min(1).nullable().optional(),
  descriptionAr: z.string().nullable().optional(),
  descriptionEn: z.string().nullable().optional(),
  imageUrl: mediaUrlSchema.nullable().optional(),
  startsAt: z.string().datetime(),
  endsAt: z.string().datetime().nullable().optional(),
  location: z.string().nullable().optional(),
  isOnline: z.boolean().optional(),
  isPublished: z.boolean().optional(),
}).strict().refine(
  ({ startsAt, endsAt }) => !endsAt || new Date(endsAt) >= new Date(startsAt),
  { path: ['endsAt'], message: 'يجب أن يكون وقت الانتهاء بعد وقت البداية' },
)

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const user = await requireAuth()
    requirePermission(user, 'events.manage')

    const parsed = UpdateEventSchema.safeParse(await request.json())
    if (!parsed.success) {
      return apiFailure(400, 'VALIDATION_ERROR', 'بيانات الفعالية غير صحيحة', parsed.error.flatten())
    }

    const { id } = await params
    const data = parsed.data
    const event = await prisma.$transaction(async (tx) => {
      await tx.event.update({
        where: { id },
        data: {
          slug: data.slug,
          startsAt: new Date(data.startsAt),
          ...(data.endsAt !== undefined && { endsAt: data.endsAt ? new Date(data.endsAt) : null }),
          ...(data.imageUrl !== undefined && { imageUrl: data.imageUrl }),
          ...(data.location !== undefined && { location: data.location }),
          ...(data.isOnline !== undefined && { isOnline: data.isOnline }),
          ...(data.isPublished !== undefined && { isPublished: data.isPublished }),
        },
      })

      await tx.eventTranslation.upsert({
        where: { eventId_locale: { eventId: id, locale: 'ar' } },
        update: {
          title: data.titleAr,
          ...(data.descriptionAr !== undefined && { description: data.descriptionAr }),
        },
        create: {
          eventId: id,
          locale: 'ar',
          title: data.titleAr,
          description: data.descriptionAr ?? null,
        },
      })

      if (data.titleEn) {
        await tx.eventTranslation.upsert({
          where: { eventId_locale: { eventId: id, locale: 'en' } },
          update: {
            title: data.titleEn,
            ...(data.descriptionEn !== undefined && { description: data.descriptionEn }),
          },
          create: {
            eventId: id,
            locale: 'en',
            title: data.titleEn,
            description: data.descriptionEn ?? null,
          },
        })
      } else if (data.titleEn === null) {
        await tx.eventTranslation.deleteMany({ where: { eventId: id, locale: 'en' } })
      }

      return tx.event.findUniqueOrThrow({
        where: { id },
        include: { translations: true },
      })
    })

    revalidateCacheTags(CACHE_TAGS.events)
    return apiSuccess(event)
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
    requirePermission(user, 'events.manage')
    const { id } = await params
    await prisma.event.delete({ where: { id } })
    revalidateCacheTags(CACHE_TAGS.events)
    return apiSuccess({ deleted: true })
  } catch (error) {
    return handleApiError(error)
  }
}
