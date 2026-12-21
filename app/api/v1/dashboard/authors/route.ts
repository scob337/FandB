// GET & POST /api/v1/dashboard/authors
import { type NextRequest } from 'next/server'
import { z } from 'zod'
import prisma from '@/lib/db'
import { requireAuth, requirePermission } from '@/lib/auth'
import { apiSuccess, apiFailure, handleApiError } from '@/lib/server/api-response'
import { CACHE_TAGS, revalidateCacheTags } from '@/lib/cache'

const CreateAuthorSchema = z.object({
  slug: z.string().min(2),
  avatarUrl: z.string().optional(),
  nameAr: z.string().min(2),
  nameEn: z.string().min(2),
  bioAr: z.string().optional(),
  bioEn: z.string().optional(),
  titleAr: z.string().optional(),
  titleEn: z.string().optional(),
  twitterUrl: z.string().optional(),
  linkedinUrl: z.string().optional(),
  isActive: z.boolean().optional(),
})

export async function GET() {
  try {
    await requireAuth()
    const authors = await prisma.author.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        translations: true,
        _count: { select: { articles: true } },
      },
    })
    return apiSuccess(authors)
  } catch (err) {
    return handleApiError(err)
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await requireAuth()
    requirePermission(user, 'authors.manage')
    const body = await req.json()
    const parsed = CreateAuthorSchema.safeParse(body)
    if (!parsed.success) {
      return apiFailure(400, 'VALIDATION_ERROR', 'Invalid author data', parsed.error.flatten())
    }

    const { slug, avatarUrl, twitterUrl, linkedinUrl, nameAr, nameEn, bioAr, bioEn, titleAr, titleEn, isActive } = parsed.data
    const blankToNull = (value?: string) => {
      const trimmed = value?.trim()
      return trimmed ? trimmed : null
    }

    const author = await prisma.author.create({
      data: {
        slug: slug.trim(),
        avatarUrl: blankToNull(avatarUrl),
        twitterUrl: blankToNull(twitterUrl),
        linkedinUrl: blankToNull(linkedinUrl),
        isActive: isActive ?? true,
        translations: {
          create: [
            { locale: 'ar', name: nameAr, bio: bioAr, title: titleAr },
            { locale: 'en', name: nameEn, bio: bioEn, title: titleEn },
          ],
        },
      },
      include: { translations: true },
    })

    revalidateCacheTags(CACHE_TAGS.authors, CACHE_TAGS.articles)
    return apiSuccess(author, 201)
  } catch (err) {
    return handleApiError(err)
  }
}
