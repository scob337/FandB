// GET & POST /api/v1/dashboard/media
import { type NextRequest } from 'next/server'
import { z } from 'zod'
import prisma from '@/lib/db'
import { requireAuth, requireAnyPermission, requirePermission } from '@/lib/auth'
import { apiSuccess, apiFailure, handleApiError } from '@/lib/server/api-response'
import { CACHE_TAGS, revalidateCacheTags } from '@/lib/cache'

const RegisterMediaSchema = z.object({
  filename: z.string().min(1),
  url: z.string().url(),
  objectKey: z.string().min(1),
  type: z.enum(['IMAGE', 'VIDEO', 'PDF', 'DOCUMENT']).default('IMAGE'),
  mimeType: z.string().default('image/jpeg'),
  size: z.coerce.number().int().default(0),
  width: z.coerce.number().int().optional(),
  height: z.coerce.number().int().optional(),
  altText: z.string().optional(),
  caption: z.string().optional(),
})

export async function GET(req: NextRequest) {
  try {
    const user = await requireAuth()
    requireAnyPermission(user, ['media.upload', 'media.delete'])
    const { searchParams } = req.nextUrl
    const type = searchParams.get('type')
    const parsedType = type
      ? z.enum(['IMAGE', 'VIDEO', 'PDF', 'DOCUMENT']).safeParse(type)
      : null
    if (parsedType && !parsedType.success) {
      return apiFailure(400, 'VALIDATION_ERROR', 'Invalid media type')
    }

    const media = await prisma.media.findMany({
      where: {
        ...(parsedType?.success && { type: parsedType.data }),
      },
      orderBy: { createdAt: 'desc' },
      take: 60,
    })
    return apiSuccess(media)
  } catch (err) {
    return handleApiError(err)
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await requireAuth()
    requirePermission(user, 'media.upload')
    const body = await req.json()
    const parsed = RegisterMediaSchema.safeParse(body)
    if (!parsed.success) {
      return apiFailure(400, 'VALIDATION_ERROR', 'Invalid media metadata', parsed.error.flatten())
    }

    const item = await prisma.media.create({
      data: {
        ...parsed.data,
        uploadedBy: user.id,
      },
    })
    revalidateCacheTags(CACHE_TAGS.media)
    return apiSuccess(item, 201)
  } catch (err) {
    return handleApiError(err)
  }
}
