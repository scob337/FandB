// Dashboard single media item API
import { type NextRequest } from 'next/server'
import { z } from 'zod'
import { requireAuth, requirePermission } from '@/lib/auth'
import prisma from '@/lib/db'
import { apiSuccess, apiFailure, handleApiError } from '@/lib/server/api-response'
import { CACHE_TAGS, revalidateCacheTags } from '@/lib/cache'
import { unlink } from 'node:fs/promises'
import path from 'node:path'

const UpdateMediaSchema = z.object({
  altText: z.string().optional().nullable(),
  caption: z.string().optional().nullable(),
})

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireAuth()

    const { id } = await params

    const media = await prisma.media.findUnique({
      where: { id },
      include: { folder: { select: { id: true, name: true } } },
    })

    if (!media) {
      return apiFailure(404, 'NOT_FOUND', 'Media not found')
    }

    return apiSuccess(media)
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
    requirePermission(user, 'media.upload')

    const { id } = await params
    const body = await req.json()
    const data = UpdateMediaSchema.parse(body)

    const media = await prisma.media.update({
      where: { id },
      data: {
        ...(data.altText !== undefined && { altText: data.altText }),
        ...(data.caption !== undefined && { caption: data.caption }),
      },
    })

    revalidateCacheTags(CACHE_TAGS.media)
    return apiSuccess(media)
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
    requirePermission(user, 'media.delete')

    const { id } = await params

    const media = await prisma.media.findUnique({ where: { id }, select: { objectKey: true } })
    if (media?.objectKey.startsWith('local/uploads/')) {
      const filename = media.objectKey.slice('local/uploads/'.length)
      await unlink(path.join(process.cwd(), 'public', 'uploads', filename)).catch(() => undefined)
    }
    await prisma.media.delete({ where: { id } })

    revalidateCacheTags(CACHE_TAGS.media)
    return apiSuccess({ ok: true })
  } catch (err) {
    return handleApiError(err)
  }
}
