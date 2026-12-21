import { type NextRequest } from 'next/server'
import { writeFile, mkdir, unlink } from 'node:fs/promises'
import path from 'node:path'
import { requireAuth, requirePermission } from '@/lib/auth'
import prisma from '@/lib/db'
import { apiSuccess, apiFailure } from '@/lib/server/api-response'
import { CACHE_TAGS, revalidateCacheTags } from '@/lib/cache'

function mediaType(mimeType: string) {
  if (mimeType.startsWith('image/')) return 'IMAGE'
  if (mimeType.startsWith('video/')) return 'VIDEO'
  if (mimeType === 'application/pdf') return 'PDF'
  return 'DOCUMENT'
}

export async function POST(req: NextRequest) {
  try {
    const user = await requireAuth()
    requirePermission(user, 'media.upload')
    const form = await req.formData()
    const file = form.get('file')
    if (!(file instanceof File)) return apiFailure(400, 'VALIDATION_ERROR', 'لم يتم اختيار ملف')
    if (form.get('imageOnly') === 'true') {
      const allowedImageTypes = new Set([
        'image/jpeg',
        'image/png',
        'image/webp',
        'image/gif',
        'image/avif',
      ])
      if (!allowedImageTypes.has(file.type)) {
        return apiFailure(400, 'VALIDATION_ERROR', 'صيغة الصورة غير مدعومة')
      }
      if (file.size > 10 * 1024 * 1024) {
        return apiFailure(413, 'FILE_TOO_LARGE', 'حجم الصورة يجب ألا يتجاوز 10 ميجابايت')
      }
    }

    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '-')
    const uniqueName = `${Date.now()}-${safeName}`
    const folder = path.join(process.cwd(), 'public', 'uploads')
    await mkdir(folder, { recursive: true })
    const filePath = path.join(folder, uniqueName)
    await writeFile(filePath, Buffer.from(await file.arrayBuffer()))

    const url = `/uploads/${uniqueName}`
    let item
    try {
      item = await prisma.media.create({
        data: {
          type: mediaType(file.type),
          filename: file.name,
          objectKey: `local/uploads/${uniqueName}`,
          url,
          mimeType: file.type || 'application/octet-stream',
          size: file.size,
          altText: String(form.get('altText') ?? ''),
          caption: String(form.get('caption') ?? ''),
          uploadedBy: user.id,
        },
      })
    } catch (err) {
      await unlink(filePath).catch(() => undefined)
      throw err
    }

    revalidateCacheTags(CACHE_TAGS.media)
    return apiSuccess(item, 201)
  } catch (err) {
    if (err instanceof Error && err.message === 'UNAUTHORIZED') {
      return apiFailure(401, 'UNAUTHORIZED', 'Authentication required')
    }
    if (err instanceof Error && err.message === 'FORBIDDEN') {
      return apiFailure(403, 'FORBIDDEN', 'Insufficient permissions')
    }
    const code =
      typeof err === 'object' && err !== null && 'code' in err ? err.code : undefined
    if (code === 'P1000' || code === 'P1001' || code === 'P1002') {
      return apiFailure(
        503,
        'DATABASE_UNAVAILABLE',
        'تعذر الاتصال بقاعدة البيانات لتسجيل الصورة. تحقق من إعدادات الاتصال ثم أعد المحاولة.'
      )
    }
    return apiFailure(500, 'INTERNAL_ERROR', 'تعذر رفع الملف')
  }
}
