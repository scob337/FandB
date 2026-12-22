import { type NextRequest } from 'next/server'
import { z } from 'zod'
import { requireAuth, requireAnyPermission } from '@/lib/auth'
import prisma from '@/lib/db'
import { apiFailure, apiSuccess, handleApiError } from '@/lib/server/api-response'
import { mediaUrlSchema } from '@/lib/media-url'
import { CACHE_TAGS, revalidateCacheTags } from '@/lib/cache'

const UpdateIssueSchema = z.object({
  issueNumber: z.number().int().positive(),
  titleAr: z.string().trim().min(1),
  titleEn: z.string().trim().min(1).nullable().optional(),
  coverUrl: mediaUrlSchema.nullable().optional(),
  pdfUrl: z.string().url().nullable().optional(),
  publishedAt: z.string().datetime().nullable().optional(),
  excerptAr: z.string().nullable().optional(),
  excerptEn: z.string().nullable().optional(),
}).strict()

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const user = await requireAuth()
    requireAnyPermission(user, ['magazine.manage', 'pdf_archives.manage'])

    const parsed = UpdateIssueSchema.safeParse(await request.json())
    if (!parsed.success) {
      return apiFailure(400, 'VALIDATION_ERROR', 'بيانات العدد غير صحيحة', parsed.error.flatten())
    }

    const { id } = await params
    const data = parsed.data
    const issue = await prisma.$transaction(async (tx) => {
      await tx.magazineIssue.update({
        where: { id },
        data: {
          issueNumber: data.issueNumber,
          ...(data.coverUrl !== undefined && { coverUrl: data.coverUrl }),
          ...(data.pdfUrl !== undefined && { pdfUrl: data.pdfUrl }),
          ...(data.publishedAt !== undefined && {
            publishedAt: data.publishedAt ? new Date(data.publishedAt) : null,
          }),
        },
      })

      await tx.magazineIssueTranslation.upsert({
        where: { issueId_locale: { issueId: id, locale: 'ar' } },
        update: {
          title: data.titleAr,
          ...(data.excerptAr !== undefined && { excerpt: data.excerptAr }),
        },
        create: {
          issueId: id,
          locale: 'ar',
          title: data.titleAr,
          excerpt: data.excerptAr ?? null,
        },
      })

      if (data.titleEn) {
        await tx.magazineIssueTranslation.upsert({
          where: { issueId_locale: { issueId: id, locale: 'en' } },
          update: {
            title: data.titleEn,
            ...(data.excerptEn !== undefined && { excerpt: data.excerptEn }),
          },
          create: {
            issueId: id,
            locale: 'en',
            title: data.titleEn,
            excerpt: data.excerptEn ?? null,
          },
        })
      } else if (data.titleEn === null) {
        await tx.magazineIssueTranslation.deleteMany({ where: { issueId: id, locale: 'en' } })
      }

      return tx.magazineIssue.findUniqueOrThrow({
        where: { id },
        include: { translations: true },
      })
    })

    revalidateCacheTags(CACHE_TAGS.magazine)
    return apiSuccess(issue)
  } catch (error) {
    return handleApiError(error)
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const user = await requireAuth()
    requireAnyPermission(user, ['magazine.manage', 'pdf_archives.manage'])
    const { id } = await params
    await prisma.magazineIssue.delete({ where: { id } })
    revalidateCacheTags(CACHE_TAGS.magazine)
    return apiSuccess({ deleted: true })
  } catch (error) {
    return handleApiError(error)
  }
}
