// GET & POST /api/v1/dashboard/tags
import { type NextRequest } from 'next/server'
import { z } from 'zod'
import prisma from '@/lib/db'
import { requireAuth } from '@/lib/auth'
import { apiSuccess, apiFailure } from '@/lib/server/api-response'
import { CACHE_TAGS, revalidateCacheTags } from '@/lib/cache'

const CreateTagSchema = z.object({
  slug: z.string().min(2),
  nameAr: z.string().min(2),
  nameEn: z.string().min(2),
})

export async function GET() {
  try {
    await requireAuth()
    const tags = await prisma.tag.findMany({
      orderBy: { createdAt: 'desc' },
      include: { _count: { select: { articles: true } } },
    })
    return apiSuccess(tags)
  } catch (err: any) {
    if (err.message === 'UNAUTHORIZED') return apiFailure(401, 'UNAUTHORIZED', 'Authentication required')
    return apiFailure(500, 'INTERNAL_ERROR', 'Failed to fetch tags')
  }
}

export async function POST(req: NextRequest) {
  try {
    await requireAuth()
    const body = await req.json()
    const parsed = CreateTagSchema.safeParse(body)
    if (!parsed.success) {
      return apiFailure(400, 'VALIDATION_ERROR', 'Invalid tag data', parsed.error.flatten())
    }

    const tag = await prisma.tag.create({ data: parsed.data })
    revalidateCacheTags(CACHE_TAGS.tags, CACHE_TAGS.articles)
    return apiSuccess(tag, 201)
  } catch (err: any) {
    if (err.message === 'UNAUTHORIZED') return apiFailure(401, 'UNAUTHORIZED', 'Authentication required')
    return apiFailure(500, 'INTERNAL_ERROR', 'Failed to create tag')
  }
}
