import 'server-only'
import prisma from '@/lib/db'
import type { Locale } from '@/lib/types'
import { CACHE_TAGS, cachedQuery } from '@/lib/cache'
import { isDatabaseAvailable } from '@/lib/server/database'
import { getDemoCategory } from '@/lib/server/demo-data'

export async function validateCategoryParent(
  parentId: string | null | undefined,
  categoryId?: string,
): Promise<string | null> {
  if (!parentId) return null
  if (parentId === categoryId) return 'A category cannot be its own parent'

  const parent = await prisma.category.findUnique({
    where: { id: parentId },
    select: { id: true, parentId: true },
  })

  if (!parent) return 'The selected parent category does not exist'
  if (parent.parentId) return 'Subcategories can only belong to a top-level category'

  if (categoryId) {
    const childCount = await prisma.category.count({
      where: { parentId: categoryId },
    })
    if (childCount > 0) {
      return 'A category with subcategories cannot be moved under another category'
    }
  }

  return null
}

export const getDashboardCategoryOptions = cachedQuery(
  async (locale: Locale) => {
    const categories = await prisma.category.findMany({
      where: { isActive: true },
      orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
      include: { translations: { where: { locale } } },
    })

    const names = new Map(
      categories.map((category) => [
        category.id,
        category.translations[0]?.name ?? category.slug,
      ]),
    )

    return categories.map((category) => ({
      id: category.id,
      name: names.get(category.id)!,
      parentId: category.parentId,
      parentName: category.parentId ? names.get(category.parentId) ?? null : null,
    }))
  },
  ['dashboard-category-options'],
  [CACHE_TAGS.categories],
)

export const getCategories = cachedQuery(
  async (locale: Locale) => {
    const cats = await prisma.category.findMany({
      where: { isActive: true, parentId: null },
      orderBy: { sortOrder: 'asc' },
      include: {
        translations: { where: { locale } },
        _count: { select: { articles: true } },
      },
    })

    return cats.map((c) => ({
      id: c.id,
      slug: c.slug,
      name: c.translations[0]?.name ?? c.slug,
      description: c.translations[0]?.description ?? null,
      heroEyebrow: c.translations[0]?.heroEyebrow ?? null,
      bannerImage: c.bannerImage,
      articleCount: c._count.articles,
    }))
  },
  ['public-categories'],
  [CACHE_TAGS.categories, CACHE_TAGS.articles],
)

export const getCategoryBySlug = cachedQuery(
  async (slug: string, locale: Locale) => {
    if (!(await isDatabaseAvailable())) {
      return getDemoCategory(slug, locale)
    }

    const cat = await prisma.category.findUnique({
      where: { slug },
      include: {
        translations: { where: { locale } },
        _count: { select: { articles: true } },
      },
    })

    if (!cat) return null

    return {
      id: cat.id,
      slug: cat.slug,
      name: cat.translations[0]?.name ?? cat.slug,
      description: cat.translations[0]?.description ?? null,
      heroEyebrow: cat.translations[0]?.heroEyebrow ?? null,
      bannerImage: cat.bannerImage,
      seoTitle: cat.translations[0]?.seoTitle ?? null,
      seoDesc: cat.translations[0]?.seoDesc ?? null,
      articleCount: cat._count.articles,
    }
  },
  ['public-category-by-slug'],
  [CACHE_TAGS.categories, CACHE_TAGS.articles],
)
