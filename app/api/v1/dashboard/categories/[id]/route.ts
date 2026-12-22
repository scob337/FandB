// GET, PUT, DELETE /api/v1/dashboard/categories/[id]
import { type NextRequest } from 'next/server'
import { z } from 'zod'
import prisma from '@/lib/db'
import { requireAuth, requireCategoryAccess, requirePermission } from '@/lib/auth'
import { apiFailure, apiSuccess, handleApiError } from '@/lib/server/api-response'
import { CACHE_TAGS, revalidateCacheTags } from '@/lib/cache'
import { validateCategoryParent } from '@/lib/server/categories'

const UpdateCategorySchema = z.object({
  slug: z.string().min(2).optional(),
  sortOrder: z.coerce.number().int().optional(),
  isActive: z.boolean().optional(),
  parentId: z.string().uuid().nullable().optional(),
  nameAr: z.string().min(2).optional(),
  nameEn: z.string().min(2).optional(),
  descAr: z.string().optional(),
  descEn: z.string().optional(),
  heroEyebrowAr: z.string().optional(),
  heroEyebrowEn: z.string().optional(),
  bannerImage: z.string().max(2000).nullable().optional(),
})

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireAuth()
    requirePermission(user, 'categories.manage')
    const { id } = await params
    requireCategoryAccess(user, [id])
    const category = await prisma.category.findUnique({
      where: { id },
      include: { translations: true, _count: { select: { articles: true } } },
    })
    if (!category) return apiFailure(404, 'NOT_FOUND', 'Category not found')
    return apiSuccess(category)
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
    requirePermission(user, 'categories.manage')
    const { id } = await params
    requireCategoryAccess(user, [id])
    const body = await req.json()
    const parsed = UpdateCategorySchema.safeParse(body)
    if (!parsed.success) {
      return apiFailure(400, 'VALIDATION_ERROR', 'Invalid data', parsed.error.flatten())
    }

    const {
      slug,
      sortOrder,
      isActive,
      parentId,
      nameAr,
      nameEn,
      descAr,
      descEn,
      heroEyebrowAr,
      heroEyebrowEn,
      bannerImage,
    } = parsed.data
    const parentError = await validateCategoryParent(parentId, id)
    if (parentError) return apiFailure(400, 'INVALID_PARENT', parentError)
    if (parentId) requireCategoryAccess(user, [parentId])

    const updated = await prisma.$transaction(async (tx) => {
      const cat = await tx.category.update({
        where: { id },
        data: {
          ...(slug && { slug }),
          ...(bannerImage !== undefined && { bannerImage }),
          ...(sortOrder !== undefined && { sortOrder }),
          ...(isActive !== undefined && { isActive }),
          ...(parentId !== undefined && { parentId }),
        },
      })

      if (nameAr) {
        await tx.categoryTranslation.upsert({
          where: { categoryId_locale: { categoryId: id, locale: 'ar' } },
          update: { name: nameAr, description: descAr, heroEyebrow: heroEyebrowAr },
          create: {
            categoryId: id,
            locale: 'ar',
            name: nameAr,
            description: descAr,
            heroEyebrow: heroEyebrowAr,
          },
        })
      }

      if (nameEn) {
        await tx.categoryTranslation.upsert({
          where: { categoryId_locale: { categoryId: id, locale: 'en' } },
          update: { name: nameEn, description: descEn, heroEyebrow: heroEyebrowEn },
          create: {
            categoryId: id,
            locale: 'en',
            name: nameEn,
            description: descEn,
            heroEyebrow: heroEyebrowEn,
          },
        })
      }

      return cat
    })

    revalidateCacheTags(CACHE_TAGS.categories, CACHE_TAGS.articles, CACHE_TAGS.navigation)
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
    requirePermission(user, 'categories.manage')
    const { id } = await params
    requireCategoryAccess(user, [id])
    await prisma.category.delete({ where: { id } })
    revalidateCacheTags(CACHE_TAGS.categories, CACHE_TAGS.articles, CACHE_TAGS.navigation)
    return apiSuccess({ deleted: true })
  } catch (err) {
    return handleApiError(err)
  }
}
