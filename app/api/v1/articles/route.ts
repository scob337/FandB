// GET /api/v1/articles?locale=ar&page=1&pageSize=12&categorySlug=economy&search=...
import { type NextRequest } from 'next/server'
import { z } from 'zod'
import { getArticles } from '@/lib/server/articles'
import { apiSuccess, apiFailure } from '@/lib/server/api-response'

const QuerySchema = z.object({
  locale: z.enum(['ar', 'en']).default('ar'),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(50).default(12),
  categorySlug: z.string().optional(),
  search: z.string().trim().max(100).optional(),
  isFeatured: z.enum(['true', 'false']).optional(),
  isBreaking: z.enum(['true', 'false']).optional(),
  status: z.enum([
    'DRAFT',
    'PENDING_REVIEW',
    'APPROVED',
    'REJECTED',
    'SCHEDULED',
    'PUBLISHED',
    'ARCHIVED',
  ]).default('PUBLISHED'),
})

export async function GET(req: NextRequest) {
  try {
    const params = Object.fromEntries(req.nextUrl.searchParams)
    const result = QuerySchema.safeParse(params)

    if (!result.success) {
      return apiFailure(400, 'VALIDATION_ERROR', 'Invalid query params', result.error.flatten())
    }

    const { locale, page, pageSize, categorySlug, search, isFeatured, isBreaking, status } = result.data

    const data = await getArticles({
      locale,
      page,
      pageSize,
      categorySlug,
      search,
      isFeatured: isFeatured === 'true' ? true : isFeatured === 'false' ? false : undefined,
      isBreaking: isBreaking === 'true' ? true : undefined,
      status,
    })

    return apiSuccess(data)
  } catch {
    return apiFailure(500, 'INTERNAL_ERROR', 'Failed to fetch articles')
  }
}
