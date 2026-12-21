// GET /api/v1/articles/[slug]
import { type NextRequest } from 'next/server'
import { getArticleBySlug } from '@/lib/server/articles'
import { apiSuccess, apiFailure } from '@/lib/server/api-response'

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params
    const locale = (req.nextUrl.searchParams.get('locale') ?? 'ar') as 'ar' | 'en'

    const article = await getArticleBySlug(slug, locale)
    if (!article) {
      return apiFailure(404, 'NOT_FOUND', 'Article not found')
    }

    return apiSuccess(article)
  } catch {
    return apiFailure(500, 'INTERNAL_ERROR', 'Failed to fetch article')
  }
}
