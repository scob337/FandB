import { createHmac } from 'node:crypto'
import { isIP } from 'node:net'
import type { NextRequest } from 'next/server'
import prisma from '@/lib/db'
import { CACHE_TAGS, revalidateCacheTags } from '@/lib/cache'
import { apiFailure, apiSuccess, handleApiError } from '@/lib/server/api-response'

export const runtime = 'nodejs'

function getClientIp(request: NextRequest): string | null {
  const candidates = [
    request.headers.get('cf-connecting-ip'),
    request.headers.get('x-real-ip'),
    request.headers.get('x-forwarded-for')?.split(',')[0],
  ]

  for (const candidate of candidates) {
    const ip = candidate?.trim()
    if (ip && isIP(ip)) return ip
  }

  return null
}

function hashIp(ip: string): string {
  const secret =
    process.env.VISITOR_HASH_SECRET ??
    process.env.AUTH_SECRET ??
    'dev-secret-change-in-prod'

  return createHmac('sha256', secret).update(ip).digest('hex')
}

export async function POST(request: NextRequest) {
  let pathname: unknown
  try {
    const body = await request.json()
    pathname = body?.pathname
  } catch {
    return apiFailure(400, 'INVALID_REQUEST', 'A page path is required')
  }

  if (
    typeof pathname !== 'string' ||
    pathname.length > 512 ||
    !pathname.startsWith('/') ||
    pathname.startsWith('//') ||
    pathname.includes('?') ||
    pathname.includes('#')
  ) {
    return apiFailure(400, 'INVALID_REQUEST', 'A valid page path is required')
  }

  const segments = pathname.split('/').filter(Boolean)
  if (
    !['ar', 'en'].includes(segments[0] ?? '') ||
    ['dashboard', 'admin-portal', 'api'].includes(segments[1] ?? '')
  ) {
    return apiFailure(400, 'INVALID_REQUEST', 'Only public pages can be tracked')
  }

  const ip = getClientIp(request)
  if (!ip) {
    return apiFailure(400, 'CLIENT_IP_UNAVAILABLE', 'The client IP could not be determined')
  }

  try {
    let articleId: string | null = null
    if (segments.length === 3 && segments[1] === 'article') {
      let slug: string
      try {
        slug = decodeURIComponent(segments[2])
      } catch {
        return apiFailure(400, 'INVALID_REQUEST', 'The article path is invalid')
      }

      const translation = await prisma.articleTranslation.findFirst({
        where: {
          locale: segments[0] as 'ar' | 'en',
          slug,
          status: 'PUBLISHED',
          article: { status: 'PUBLISHED', deletedAt: null },
        },
        select: { articleId: true },
      })
      articleId = translation?.articleId ?? null
    }

    const ipHash = hashIp(ip)
    const now = new Date()
    const visitDate = new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()),
    )
    const result = await prisma.$transaction(async (transaction) => {
      const visitor = await transaction.siteVisitor.upsert({
        where: { ipHash },
        create: { ipHash, lastSeenAt: now },
        update: { lastSeenAt: now },
        select: { id: true },
      })

      await transaction.siteVisit.createMany({
        data: [{
          visitorId: visitor.id,
          path: `/${segments.join('/')}`,
          visitedAt: now,
          visitDate,
        }],
        skipDuplicates: true,
      })

      if (!articleId) return false

      const articleView = await transaction.articleView.createMany({
        data: [{ articleId, visitorId: visitor.id, viewedAt: now }],
        skipDuplicates: true,
      })
      return articleView.count > 0
    })

    if (result) revalidateCacheTags(CACHE_TAGS.articles)
    return apiSuccess({ recorded: true })
  } catch (error) {
    console.error('Failed to record site visit', error)
    return handleApiError(error)
  }
}
