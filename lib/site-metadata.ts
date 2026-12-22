import type { Metadata } from 'next'
import type { PublicSiteContent } from '@/lib/site-content'
import type { Locale } from '@/lib/types'

export function getPublicPageMetadata(
  content: PublicSiteContent,
  page: keyof PublicSiteContent['seo'],
  locale: Locale,
): Metadata {
  const seo = content.seo[page]
  return {
    title: seo.title[locale],
    description: seo.description[locale],
    keywords: seo.keywords[locale]
      .split(/[,\n]/)
      .map((keyword) => keyword.trim())
      .filter(Boolean),
  }
}
