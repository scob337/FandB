// GET & POST /api/v1/dashboard/home-hero — manually selected homepage hero articles
import { type NextRequest } from 'next/server'
import { z } from 'zod'
import prisma from '@/lib/db'
import { requireAuth, requirePermission } from '@/lib/auth'
import { apiSuccess, apiFailure, handleApiError } from '@/lib/server/api-response'
import { CACHE_TAGS, revalidateCacheTags } from '@/lib/cache'
import {
  DEFAULT_PUBLIC_SITE_CONTENT,
  normalizePublicSiteContent,
  publicSiteContentSchema,
} from '@/lib/site-content'

const HeroSchema = z.object({
  articleIds: z.array(z.string().min(1).max(80)).max(10),
})

async function loadCurrentContent() {
  const saved = await prisma.siteSettings.findUnique({
    where: { key: 'publicSiteContent' },
    select: { value: true },
  })
  return saved ? normalizePublicSiteContent(saved.value) : DEFAULT_PUBLIC_SITE_CONTENT
}

export async function GET() {
  try {
    const user = await requireAuth()
    requirePermission(user, 'page_content.manage')
    const content = await loadCurrentContent()
    return apiSuccess({ articleIds: content.heroArticleIds })
  } catch (error) {
    return handleApiError(error)
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await requireAuth()
    requirePermission(user, 'page_content.manage')

    const parsed = HeroSchema.safeParse(await req.json())
    if (!parsed.success) {
      return apiFailure(400, 'VALIDATION_ERROR', 'Invalid hero articles', parsed.error.flatten())
    }
    const articleIds = [...new Set(parsed.data.articleIds)]

    const publishedCount = await prisma.article.count({
      where: {
        id: { in: articleIds },
        status: 'PUBLISHED',
        deletedAt: null,
      },
    })
    if (publishedCount !== articleIds.length) {
      return apiFailure(400, 'VALIDATION_ERROR', 'One or more selected articles are not published')
    }

    const current = await loadCurrentContent()
    const next = { ...current, heroArticleIds: articleIds }
    const validated = publicSiteContentSchema.safeParse(next)
    if (!validated.success) {
      return apiFailure(400, 'VALIDATION_ERROR', 'Invalid site content', validated.error.flatten())
    }

    await prisma.siteSettings.upsert({
      where: { key: 'publicSiteContent' },
      update: { value: validated.data },
      create: { key: 'publicSiteContent', value: validated.data },
    })

    revalidateCacheTags(CACHE_TAGS.settings, CACHE_TAGS.navigation)
    return apiSuccess({ articleIds })
  } catch (error) {
    return handleApiError(error)
  }
}
