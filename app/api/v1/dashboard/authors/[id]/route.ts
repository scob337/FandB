// GET, PUT, DELETE /api/v1/dashboard/authors/[id]
import { type NextRequest } from 'next/server'
import { z } from 'zod'
import prisma from '@/lib/db'
import { requireAuth, requirePermission } from '@/lib/auth'
import { apiSuccess, apiFailure, handleApiError } from '@/lib/server/api-response'
import { CACHE_TAGS, revalidateCacheTags } from '@/lib/cache'

const UpdateAuthorSchema = z.object({
  slug: z.string().min(2).optional(),
  avatarUrl: z.string().optional(),
  isActive: z.boolean().optional(),
  twitterUrl: z.string().optional(),
  linkedinUrl: z.string().optional(),
  nameAr: z.string().min(2).optional(),
  nameEn: z.string().min(2).optional(),
  bioAr: z.string().optional(),
  bioEn: z.string().optional(),
  titleAr: z.string().optional(),
  titleEn: z.string().optional(),
})

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireAuth()
    const { id } = await params
    const author = await prisma.author.findUnique({
      where: { id },
      include: { translations: true, _count: { select: { articles: true } } },
    })
    if (!author) return apiFailure(404, 'NOT_FOUND', 'Author not found')
    return apiSuccess(author)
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
    requirePermission(user, 'authors.manage')
    const { id } = await params
    const body = await req.json()
    const parsed = UpdateAuthorSchema.safeParse(body)
    if (!parsed.success) {
      return apiFailure(400, 'VALIDATION_ERROR', 'Invalid data', parsed.error.flatten())
    }

    const { slug, avatarUrl, isActive, twitterUrl, linkedinUrl, nameAr, nameEn, bioAr, bioEn, titleAr, titleEn } = parsed.data
    const blankToNull = (value?: string) => {
      const trimmed = value?.trim()
      return trimmed ? trimmed : null
    }

    const updated = await prisma.$transaction(async (tx) => {
      const author = await tx.author.update({
        where: { id },
        data: {
          ...(slug && { slug: slug.trim() }),
          ...(avatarUrl !== undefined && { avatarUrl: blankToNull(avatarUrl) }),
          ...(isActive !== undefined && { isActive }),
          ...(twitterUrl !== undefined && { twitterUrl: blankToNull(twitterUrl) }),
          ...(linkedinUrl !== undefined && { linkedinUrl: blankToNull(linkedinUrl) }),
        },
      })

      if (nameAr) {
        await tx.authorTranslation.upsert({
          where: { authorId_locale: { authorId: id, locale: 'ar' } },
          update: { name: nameAr, bio: bioAr, title: titleAr },
          create: { authorId: id, locale: 'ar', name: nameAr, bio: bioAr, title: titleAr },
        })
      }

      if (nameEn) {
        await tx.authorTranslation.upsert({
          where: { authorId_locale: { authorId: id, locale: 'en' } },
          update: { name: nameEn, bio: bioEn, title: titleEn },
          create: { authorId: id, locale: 'en', name: nameEn, bio: bioEn, title: titleEn },
        })
      }

      return author
    })

    revalidateCacheTags(CACHE_TAGS.authors, CACHE_TAGS.articles)
    return apiSuccess(updated)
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
    requirePermission(user, 'authors.manage')
    const { id } = await params
    const articleCount = await prisma.article.count({
      where: { authorId: id, deletedAt: null },
    })
    if (articleCount > 0) {
      return apiFailure(
        409,
        'AUTHOR_IN_USE',
        'لا يمكن حذف الكاتب لأن هناك مقالات منشورة باسمه. انقل المقالات إلى كاتب آخر أولاً.',
      )
    }
    await prisma.author.delete({ where: { id } })
    revalidateCacheTags(CACHE_TAGS.authors, CACHE_TAGS.articles)
    return apiSuccess({ deleted: true })
  } catch (err) {
    return handleApiError(err)
  }
}
