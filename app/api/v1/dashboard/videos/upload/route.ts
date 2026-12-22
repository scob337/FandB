import { type NextRequest } from 'next/server'
import { mkdir, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { requireAuth, requirePermission } from '@/lib/auth'
import { apiFailure, apiSuccess, handleApiError } from '@/lib/server/api-response'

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
    await writeFile(path.join(folder, uniqueName), Buffer.from(await file.arrayBuffer()))

    return apiSuccess({ url: `/uploads/${uniqueName}`, filename: file.name }, 201)
  } catch (error) {
    return handleApiError(error)
  }
}
