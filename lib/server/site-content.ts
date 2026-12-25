import 'server-only'
import prisma from '@/lib/db'
import { CACHE_TAGS, cachedQuery } from '@/lib/cache'
import {
  DEFAULT_VIDEO_ASIDE_SETTINGS,
  DEFAULT_PUBLIC_SITE_CONTENT,
  normalizeOpinions,
  normalizeVideoAsideSettings,
  normalizePublicSiteContent,
  type OpinionItem,
  type VideoAsideSettings,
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

export const getVideoAsideSettings = cachedQuery(
  async (): Promise<VideoAsideSettings> => {
    const saved = await prisma.siteSettings.findUnique({
      where: { key: 'videoAsideSettings' },
      select: { value: true },
    })
    return saved
      ? normalizeVideoAsideSettings(saved.value)
      : DEFAULT_VIDEO_ASIDE_SETTINGS
  },
  ['video-aside-settings'],
  [CACHE_TAGS.settings],
)

export const getOpinions = cachedQuery(
  async (): Promise<OpinionItem[]> => {
    try {
      const saved = await prisma.siteSettings.findUnique({
        where: { key: 'opinions' },
        select: { value: true },
      })
      return saved ? normalizeOpinions(saved.value) : []
    } catch {
      return []
    }
  },
  ['opinions'],
  [CACHE_TAGS.settings],
)
