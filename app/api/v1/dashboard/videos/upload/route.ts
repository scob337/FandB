import { type NextRequest } from 'next/server'
import { mkdir, unlink, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { requireAuth, requirePermission } from '@/lib/auth'
import prisma from '@/lib/db'
import { apiFailure, apiSuccess, handleApiError } from '@/lib/server/api-response'
import { CACHE_TAGS, revalidateCacheTags } from '@/lib/cache'

const allowedVideoTypes = new Set([
  'video/mp4',
  'video/webm',
  'video/ogg',
  'video/quicktime',
  'video/x-m4v',
  'video/mpeg',
])

export async function POST(request: NextRequest) {
  try {
    const user = await requireAuth()
    requirePermission(user, 'videos.manage')

    const form = await request.formData()
    const file = form.get('file')
    if (!(file instanceof File)) {
      return apiFailure(400, 'VALIDATION_ERROR', 'لم يتم اختيار ملف فيديو')
    }
    if (!allowedVideoTypes.has(file.type)) {
      return apiFailure(400, 'VALIDATION_ERROR', 'صيغة الفيديو غير مدعومة')
    }
    if (file.size > 500 * 1024 * 1024) {
      return apiFailure(413, 'FILE_TOO_LARGE', 'حجم الفيديو يجب ألا يتجاوز 500 ميجابايت')
    }

    const extension = path.extname(file.name).toLowerCase().replace(/[^a-z0-9.]/g, '') || '.mp4'
    const safeName = file.name
      .replace(/\.[^/.]+$/, '')
      .replace(/[^a-zA-Z0-9_-]/g, '-')
      .replace(/-+/g, '-')
      .slice(0, 80) || 'video'
    const uniqueName = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}-${safeName}${extension}`
    const folder = path.join(process.cwd(), 'public', 'uploads')
    await mkdir(folder, { recursive: true })
    const filePath = path.join(folder, uniqueName)
    await writeFile(filePath, Buffer.from(await file.arrayBuffer()))
    const url = `/uploads/${uniqueName}`
    try {
      const media = await prisma.media.create({
        data: {
          type: 'VIDEO',
          filename: file.name,
          objectKey: `local/uploads/${uniqueName}`,
          url,
          mimeType: file.type,
          size: file.size,
          uploadedBy: user.id,
        },
        select: { id: true, filename: true, url: true, mimeType: true, size: true },
      })
      revalidateCacheTags(CACHE_TAGS.media)
      return apiSuccess(media, 201)
    } catch (error) {
      await unlink(filePath).catch(() => undefined)
      throw error
    }
  } catch (error) {
    return handleApiError(error)
  }
}
