// GET & POST /api/v1/dashboard/categories
import { type NextRequest } from 'next/server'
import { z } from 'zod'
import prisma from '@/lib/db'
import { requireAuth, requireCategoryAccess, requirePermission } from '@/lib/auth'
import { apiFailure, apiSuccess, handleApiError } from '@/lib/server/api-response'
import { validateCategoryParent } from '@/lib/server/categories'
import { CACHE_TAGS, revalidateCacheTags } from '@/lib/cache'

const CreateCategorySchema = z.object({
  slug: z.string().min(2),
  sortOrder: z.coerce.number().int().default(0),
  isActive: z.boolean().default(true),
  parentId: z.string().uuid().nullable().optional(),
  nameAr: z.string().min(2),
  nameEn: z.string().min(2),
  descAr: z.string().optional(),
  descEn: z.string().optional(),
  heroEyebrowAr: z.string().optional(),
  heroEyebrowEn: z.string().optional(),
  bannerImage: z.string().max(2000).nullable().optional(),
})

export async function GET() {
  try {
    const user = await requireAuth()
    requirePermission(user, 'categories.manage')
    const categories = await prisma.category.findMany({
      where: user.permissions.includes('*')
        ? undefined
        : { id: { in: user.categoryIds } },
      orderBy: { sortOrder: 'asc' },
      include: {
        translations: true,
        _count: { select: { articles: true } },
      },
    })
    return apiSuccess(categories)
  } catch (err) {
    return handleApiError(err)
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await requireAuth()
    requirePermission(user, 'categories.manage')
    const body = await req.json()
    const parsed = CreateCategorySchema.safeParse(body)
    if (!parsed.success) {
      return apiFailure(400, 'VALIDATION_ERROR', 'Invalid category data', parsed.error.flatten())
    }

    const {
      slug,
      sortOrder,
      isActive,
      nameAr,
      nameEn,
      descAr,
      descEn,
      heroEyebrowAr,
      heroEyebrowEn,
      bannerImage,
      parentId,
    } = parsed.data
    const parentError = await validateCategoryParent(parentId)
    if (parentError) return apiFailure(400, 'INVALID_PARENT', parentError)
    if (parentId) requireCategoryAccess(user, [parentId])
    else requireCategoryAccess(user, [])

    const category = await prisma.category.create({
      data: {
        slug,
        bannerImage: bannerImage ?? null,
        sortOrder,
        isActive,
        parentId: parentId ?? null,
        translations: {
          create: [
            { locale: 'ar', name: nameAr, description: descAr, heroEyebrow: heroEyebrowAr },
            { locale: 'en', name: nameEn, description: descEn, heroEyebrow: heroEyebrowEn },
          ],
        },
      },
      include: { translations: true },
    })

    revalidateCacheTags(CACHE_TAGS.categories, CACHE_TAGS.articles, CACHE_TAGS.navigation)
    return apiSuccess(category, 201)
  } catch (err) {
    return handleApiError(err)
  }
}
