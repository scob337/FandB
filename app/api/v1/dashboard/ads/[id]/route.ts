// Dashboard single advertisement API
import { type NextRequest } from 'next/server'
import { z } from 'zod'
import { requireAuth, requirePermission } from '@/lib/auth'
import prisma from '@/lib/db'
import { apiSuccess, apiFailure, handleApiError } from '@/lib/server/api-response'
import { mediaUrlSchema } from '@/lib/media-url'
import { CACHE_TAGS, revalidateCacheTags } from '@/lib/cache'

const AD_PLACEMENTS = [
  'HOMEPAGE_HERO',
  'HOMEPAGE_SIDEBAR',
  'HOMEPAGE_POPUP',
  'GLOBAL_POPUP',
  'CATEGORY_TOP',
  'CATEGORY_SIDEBAR',
  'ARTICLE_TOP',
  'ARTICLE_INLINE',
  'ARTICLE_SIDEBAR',
  'VIDEO',
  'SPONSORSHIP',
] as const

const AD_STATUSES = ['DRAFT', 'ACTIVE', 'PAUSED', 'EXPIRED'] as const

const UpdateAdSchema = z.object({
  title: z.string().min(1).optional(),
  titleAr: z.string().optional().nullable(),
  titleEn: z.string().optional().nullable(),
  descriptionAr: z.string().optional().nullable(),
  descriptionEn: z.string().optional().nullable(),
  buttonTextAr: z.string().optional().nullable(),
  buttonTextEn: z.string().optional().nullable(),
  imageUrl: mediaUrlSchema.nullable().optional(),
  targetUrl: z.string().url().optional().nullable(),
  placement: z.enum(AD_PLACEMENTS).optional(),
  format: z.enum(['BANNER', 'CARD', 'SIDEBAR', 'INLINE', 'POPUP']).optional(),
  status: z.enum(AD_STATUSES).optional(),
  priority: z.coerce.number().optional(),
  startsAt: z.string().datetime().optional().nullable(),
  endsAt: z.string().datetime().optional().nullable(),
  categoryId: z.string().optional().nullable(),
})

const TrackSchema = z.object({
  action: z.enum(['impression', 'click']),
})

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireAuth()
    requirePermission(user, 'advertisements.manage')

    const { id } = await params

    const ad = await prisma.advertisement.findUnique({ where: { id } })

    if (!ad) {
      return apiFailure(404, 'NOT_FOUND', 'Advertisement not found')
    }

    return apiSuccess(ad)
  } catch (err) {
    return handleApiError(err)
  }
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireAuth()
    requirePermission(user, 'advertisements.manage')

    const { id } = await params
    const body = await req.json()
    const data = UpdateAdSchema.parse(body)

    await prisma.advertisement.update({
      where: { id },
      data: {
        ...(data.title !== undefined && { title: data.title }),
        ...(data.titleAr !== undefined && { titleAr: data.titleAr }),
        ...(data.titleEn !== undefined && { titleEn: data.titleEn }),
        ...(data.descriptionAr !== undefined && { descriptionAr: data.descriptionAr }),
        ...(data.descriptionEn !== undefined && { descriptionEn: data.descriptionEn }),
        ...(data.buttonTextAr !== undefined && { buttonTextAr: data.buttonTextAr }),
        ...(data.buttonTextEn !== undefined && { buttonTextEn: data.buttonTextEn }),
        ...(data.imageUrl !== undefined && { imageUrl: data.imageUrl }),
        ...(data.targetUrl !== undefined && { targetUrl: data.targetUrl }),
        ...(data.placement !== undefined && { placement: data.placement }),
        ...(data.format !== undefined && { format: data.format }),
        ...(data.status !== undefined && { status: data.status }),
        ...(data.priority !== undefined && { priority: data.priority }),
        ...(data.startsAt !== undefined && {
          startsAt: data.startsAt ? new Date(data.startsAt) : null,
        }),
        ...(data.endsAt !== undefined && {
          endsAt: data.endsAt ? new Date(data.endsAt) : null,
        }),
        ...(data.categoryId !== undefined && { categoryId: data.categoryId }),
      },
    })

    revalidateCacheTags(CACHE_TAGS.ads)
    return apiSuccess({ id })
  } catch (err) {
    return handleApiError(err)
  }
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireAuth()
    requirePermission(user, 'advertisements.manage')

    const { id } = await params

    await prisma.advertisement.delete({ where: { id } })

    revalidateCacheTags(CACHE_TAGS.ads)
    return apiSuccess({ ok: true })
  } catch (err) {
    return handleApiError(err)
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // Track impression or click — no auth required (called from public pages)
    const { id } = await params
    const body = await req.json()
    const { action } = TrackSchema.parse(body)

    if (action === 'impression') {
      await prisma.advertisement.update({
        where: { id },
        data: { impressions: { increment: 1 } },
      })
    } else {
      await prisma.advertisement.update({
        where: { id },
        data: { clicks: { increment: 1 } },
      })
    }

    return apiSuccess({ ok: true })
  } catch (err) {
    return handleApiError(err)
  }
}
