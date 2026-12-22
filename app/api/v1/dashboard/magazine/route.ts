import { type NextRequest } from 'next/server'
import { z } from 'zod'
import { requireAuth, requireAnyPermission } from '@/lib/auth'
import prisma from '@/lib/db'
import { apiFailure, apiSuccess, handleApiError } from '@/lib/server/api-response'
import { CACHE_TAGS, revalidateCacheTags } from '@/lib/cache'
import { mediaUrlSchema } from '@/lib/media-url'

const CreateIssueSchema = z.object({
  issueNumber: z.number().int().positive(),
  titleAr: z.string().trim().min(1),
  titleEn: z.string().trim().min(1).optional(),
  coverUrl: mediaUrlSchema.optional(),
  pdfUrl: z.string().url().optional(),
  publishedAt: z.string().datetime().optional(),
  excerptAr: z.string().optional(),
  excerptEn: z.string().optional(),
})

export async function POST(request: NextRequest) {
  try {
    const user = await requireAuth()
    requireAnyPermission(user, ['magazine.manage', 'pdf_archives.manage'])

    const parsed = CreateIssueSchema.safeParse(await request.json())
    if (!parsed.success) {
      return apiFailure(400, 'VALIDATION_ERROR', 'بيانات العدد غير صحيحة', parsed.error.flatten())
    }

    const data = parsed.data
    const issue = await prisma.magazineIssue.create({
      data: {
        issueNumber: data.issueNumber,
        coverUrl: data.coverUrl,
        pdfUrl: data.pdfUrl,
        publishedAt: data.publishedAt ? new Date(data.publishedAt) : null,
        translations: {
          create: [
            { locale: 'ar', title: data.titleAr, excerpt: data.excerptAr },
            ...(data.titleEn ? [{ locale: 'en' as const, title: data.titleEn, excerpt: data.excerptEn }] : []),
          ],
        },
      },
      include: { translations: true },
    })

    revalidateCacheTags(CACHE_TAGS.magazine)
    return apiSuccess(issue, 201)
  } catch (error) {
    if (typeof error === 'object' && error !== null && 'code' in error && error.code === 'P2002') {
      return apiFailure(409, 'CONFLICT', 'رقم هذا العدد مسجل بالفعل')
    }
    return handleApiError(error)
  }
}
