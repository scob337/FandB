// Dashboard single tag API
import { type NextRequest } from 'next/server'
import { z } from 'zod'
import { requireAuth, requirePermission } from '@/lib/auth'
import prisma from '@/lib/db'
import { apiSuccess, handleApiError } from '@/lib/server/api-response'
import { CACHE_TAGS, revalidateCacheTags } from '@/lib/cache'

const UpdateTagSchema = z.object({
  slug: z.string().min(1).optional(),
  nameAr: z.string().min(1).optional(),
  nameEn: z.string().min(1).optional(),
})

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireAuth()
    requirePermission(user, 'tags.manage')

    const { id } = await params
    const body = await req.json()
    const data = UpdateTagSchema.parse(body)

    await prisma.tag.update({
      where: { id },
      data: {
        ...(data.slug !== undefined && { slug: data.slug }),
        ...(data.nameAr !== undefined && { nameAr: data.nameAr }),
        ...(data.nameEn !== undefined && { nameEn: data.nameEn }),
      },
    })

    revalidateCacheTags(CACHE_TAGS.tags, CACHE_TAGS.articles)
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
    requirePermission(user, 'tags.manage')

    const { id } = await params

    await prisma.tag.delete({ where: { id } })

    revalidateCacheTags(CACHE_TAGS.tags, CACHE_TAGS.articles)
    return apiSuccess({ ok: true })
  } catch (err) {
    return handleApiError(err)
  }
}
