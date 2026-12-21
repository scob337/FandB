import 'server-only'
import { revalidateTag } from 'next/cache'

export const CACHE_TAGS = {
  articles: 'articles',
  categories: 'categories',
  authors: 'authors',
  videos: 'videos',
  events: 'events',
  magazine: 'magazine',
  ads: 'ads',
  tags: 'tags',
  media: 'media',
  users: 'users',
  settings: 'settings',
  navigation: 'navigation',
  activity: 'activity',
} as const

export type CacheTag = (typeof CACHE_TAGS)[keyof typeof CACHE_TAGS]

/**
 * Executes server queries directly against PostgreSQL so changes in the database
 * (via dashboard, scripts, or direct edits) appear immediately on the site.
 */
export function cachedQuery<TArgs extends unknown[], TResult>(
  fn: (...args: TArgs) => Promise<TResult>,
  _keyParts: string[],
  _tags: CacheTag[],
  _revalidate: number | false = false,
): (...args: TArgs) => Promise<TResult> {
  return fn
}

/**
 * Invalidates Next.js Data Cache entries matching the given tags.
 */
export function revalidateCacheTags(...tags: CacheTag[]): void {
  const uniqueTags = new Set(tags)
  for (const tag of uniqueTags) {
    try {
      revalidateTag(tag, { expire: 0 })
    } catch {
      // Ignore if called outside a Next.js request context
    }
  }
}
