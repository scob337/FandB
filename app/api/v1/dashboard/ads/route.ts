// GET & POST /api/v1/dashboard/ads
import { type NextRequest } from 'next/server'
import { z } from 'zod'
import prisma from '@/lib/db'
import { requireAuth, requirePermission } from '@/lib/auth'
import { apiSuccess, apiFailure, handleApiError } from '@/lib/server/api-response'
import { mediaUrlSchema } from '@/lib/media-url'
import { CACHE_TAGS, revalidateCacheTags } from '@/lib/cache'

const CreateAdSchema = z.object({
  title: z.string().min(2),
  imageUrl: mediaUrlSchema.optional(),
  targetUrl: z.string().url().optional(),
  placement: z.enum([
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
  ]),
  format: z.enum(['BANNER', 'CARD', 'SIDEBAR', 'INLINE', 'POPUP']).default('BANNER'),
  titleAr: z.string().min(1).optional(),
  titleEn: z.string().min(1).optional(),
  descriptionAr: z.string().optional(),
  descriptionEn: z.string().optional(),
  buttonTextAr: z.string().optional(),
  buttonTextEn: z.string().optional(),
  priority: z.coerce.number().int().default(0),
  status: z.enum(['DRAFT', 'ACTIVE', 'PAUSED', 'EXPIRED']).default('ACTIVE'),
  startsAt: z.string().datetime().nullable().optional(),
  endsAt: z.string().datetime().nullable().optional(),
}).refine(
  ({ startsAt, endsAt }) => !startsAt || !endsAt || new Date(endsAt) >= new Date(startsAt),
  { path: ['endsAt'], message: 'End date must be after start date' },
)

export async function GET() {
  try {
    const user = await requireAuth()
    requirePermission(user, 'advertisements.manage')
    const ads = await prisma.advertisement.findMany({
      orderBy: [{ priority: 'desc' }, { createdAt: 'desc' }],
    })
    return apiSuccess(ads)
  } catch (error) {
    return handleApiError(error)
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await requireAuth()
    requirePermission(user, 'advertisements.manage')
    const body = await req.json()
    const parsed = CreateAdSchema.safeParse(body)
    if (!parsed.success) {
      return apiFailure(400, 'VALIDATION_ERROR', 'Invalid ad data', parsed.error.flatten())
    }

    const ad = await prisma.advertisement.create({
      data: {
        ...parsed.data,
        startsAt: parsed.data.startsAt ? new Date(parsed.data.startsAt) : null,
        endsAt: parsed.data.endsAt ? new Date(parsed.data.endsAt) : null,
      },
    })
    revalidateCacheTags(CACHE_TAGS.ads)
    return apiSuccess(ad, 201)
  } catch (error) {
    return handleApiError(error)
  }
}
