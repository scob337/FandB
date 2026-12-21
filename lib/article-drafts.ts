export const ARTICLE_DRAFT_STORAGE_KEY = 'money-bag:pending-article-draft'

export type ArticleDraftLocaleData = {
  title: string
  slug: string
  excerpt: string
  content: unknown
  seoTitle: string
  seoDesc: string
}

export type ArticleDraftSnapshot = {
  version: 1
  mode: 'create' | 'edit'
  articleId: string | null
  updatedAt: number
  activeLocale: 'ar' | 'en'
  isFeatured: boolean
  isBreaking: boolean
  featuredImage: string
  selectedCategoryIds: string[]
  authorId?: string
  status?: string
  scheduledAt?: string
  arData: ArticleDraftLocaleData
  enData: ArticleDraftLocaleData
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function isLocaleData(value: unknown): value is ArticleDraftLocaleData {
  if (!isRecord(value)) return false
  const content = value.content
  return (
    typeof value.title === 'string' &&
    typeof value.slug === 'string' &&
    typeof value.excerpt === 'string' &&
    isRecord(content) &&
    content.type === 'doc' &&
    Array.isArray(content.content) &&
    typeof value.seoTitle === 'string' &&
    typeof value.seoDesc === 'string'
  )
}

export function parseArticleDraft(value: string): ArticleDraftSnapshot | null {
  try {
    const draft: unknown = JSON.parse(value)
    if (!isRecord(draft)) return null
    if (
      draft.version !== 1 ||
      (draft.mode !== 'create' && draft.mode !== 'edit') ||
      (draft.mode === 'edit' && typeof draft.articleId !== 'string') ||
      (draft.articleId !== null && typeof draft.articleId !== 'string') ||
      typeof draft.updatedAt !== 'number' ||
      !Number.isFinite(draft.updatedAt) ||
      (draft.activeLocale !== 'ar' && draft.activeLocale !== 'en') ||
      typeof draft.isFeatured !== 'boolean' ||
      typeof draft.isBreaking !== 'boolean' ||
      typeof draft.featuredImage !== 'string' ||
      !Array.isArray(draft.selectedCategoryIds) ||
      !draft.selectedCategoryIds.every((id) => typeof id === 'string') ||
      (draft.authorId !== undefined && typeof draft.authorId !== 'string') ||
      (draft.status !== undefined && typeof draft.status !== 'string') ||
      (draft.scheduledAt !== undefined && typeof draft.scheduledAt !== 'string') ||
      !isLocaleData(draft.arData) ||
      !isLocaleData(draft.enData)
    ) {
      return null
    }

    return draft as ArticleDraftSnapshot
  } catch {
    return null
  }
}

export function getArticleDraftPath(draft: ArticleDraftSnapshot): string {
  return draft.mode === 'edit' && draft.articleId
    ? `/dashboard/articles/${encodeURIComponent(draft.articleId)}/edit`
    : '/dashboard/articles/new'
}
