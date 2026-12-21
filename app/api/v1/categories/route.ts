// GET /api/v1/categories
import { type NextRequest } from 'next/server'
import { z } from 'zod'
import { getCategories } from '@/lib/server/categories'
import { apiFailure, apiSuccess, handleApiError } from '@/lib/server/api-response'

export async function GET(req: NextRequest) {
  const parsed = z
    .enum(['ar', 'en'])
    .safeParse(req.nextUrl.searchParams.get('locale') ?? 'ar')
  if (!parsed.success) {
    return apiFailure(400, 'VALIDATION_ERROR', 'Locale must be ar or en')
  }

  try {
    const data = await getCategories(parsed.data)
    return apiSuccess(data)
  } catch (err) {
    return handleApiError(err)
  }
}
