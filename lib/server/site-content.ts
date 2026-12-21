import 'server-only'
import prisma from '@/lib/db'
import { CACHE_TAGS, cachedQuery } from '@/lib/cache'
import {
  DEFAULT_PUBLIC_SITE_CONTENT,
  normalizePublicSiteContent,
  type PublicSiteContent,
} from '@/lib/site-content'

export const getPublicSiteContent = cachedQuery(
  async (): Promise<PublicSiteContent> => {
    try {
      const saved = await prisma.siteSettings.findUnique({
        where: { key: 'publicSiteContent' },
        select: { value: true },
      })
      return saved
        ? normalizePublicSiteContent(saved.value)
        : DEFAULT_PUBLIC_SITE_CONTENT
    } catch {
      return DEFAULT_PUBLIC_SITE_CONTENT
    }
  },
  ['public-site-content'],
  [CACHE_TAGS.settings],
)
