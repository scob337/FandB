import type { Locale } from '@/lib/types'

export const TEMPORARY_VIDEO_SLUGS = [
  'temporary-video-link-1',
  'temporary-video-link-2',
  'temporary-video-link-3',
] as const

export type PublicVideo = {
  id: string
  title: string
  description: string | null
  youtubeId: string | null
  embedUrl: string | null
  thumbnailUrl: string | null
  duration: number | null
}

type VideoRecord = {
  id: string
  slug: string
  youtubeId: string | null
  embedUrl: string | null
  thumbnailUrl: string | null
  duration: number | null
  translations: Array<{
    locale: Locale
    title: string
    description: string | null
  }>
}

export function toPublicVideo(video: VideoRecord, locale: Locale): PublicVideo {
  const translation =
    video.translations.find((item) => item.locale === locale) ??
    video.translations[0]
  return {
    id: video.id,
    title: translation?.title ?? video.slug,
    description: translation?.description ?? null,
    youtubeId: video.youtubeId,
    embedUrl: video.embedUrl,
    thumbnailUrl: video.thumbnailUrl,
    duration: video.duration,
  }
}
