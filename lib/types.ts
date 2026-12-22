// Shared TypeScript types used across the entire platform

export type Locale = 'ar' | 'en'

export type ApiSuccess<T> = {
  data: T
  error: null
}

export type ApiFailure = {
  data: null
  error: {
    code: string
    message: string
    details?: unknown
  }
}

export type ApiResponse<T> = ApiSuccess<T> | ApiFailure

export type PaginatedResponse<T> = {
  items: T[]
  pagination: {
    page: number
    pageSize: number
    total: number
    totalPages: number
    hasNext: boolean
    hasPrev: boolean
  }
}

export type ArticleStatus =
  | 'DRAFT'
  | 'PENDING_REVIEW'
  | 'APPROVED'
  | 'REJECTED'
  | 'SCHEDULED'
  | 'PUBLISHED'
  | 'ARCHIVED'

export type ArticleListItem = {
  id: string
  status: ArticleStatus
  featuredImage: string | null
  viewCount: number
  readingTime: number
  isFeatured: boolean
  isBreaking: boolean
  publishedAt: string | null
  author: {
    id: string
    slug: string
    nameAr: string
    nameEn: string
    avatarUrl: string | null
    bio: string | null
  } | null
  translation: {
    locale: Locale
    title: string
    slug: string
    excerpt: string | null
  }
  categories: Array<{
    id: string
    slug: string
    name: string
  }>
}

export type ArticleDetail = ArticleListItem & {
  translation: {
    locale: Locale
    title: string
    slug: string
    excerpt: string | null
    contentHtml: string | null
    seoTitle: string | null
    seoDesc: string | null
    seoKeywords: string | null
  }
  tags: Array<{ id: string; slug: string; name: string }>
}

export type CategoryItem = {
  id: string
  slug: string
  name: string
  description: string | null
  heroEyebrow: string | null
  bannerImage: string | null
  seoTitle?: string | null
  seoDesc?: string | null
  articleCount: number
}

export type AuthorItem = {
  id: string
  slug: string
  avatarUrl: string | null
  name: string
  bio: string | null
  title: string | null
  articleCount: number
}

export type MediaItem = {
  id: string
  type: 'IMAGE' | 'VIDEO' | 'PDF' | 'DOCUMENT'
  filename: string
  url: string
  mimeType: string
  size: number
  width: number | null
  height: number | null
  altText: string | null
  caption: string | null
  createdAt: string
}

export type UserProfile = {
  id: string
  email: string
  name: string
  avatarUrl: string | null
  roles: string[]
  permissions: string[]
  categoryIds: string[]
}

export type AdItem = {
  id: string
  title: string
  imageUrl: string | null
  targetUrl: string | null
  placement: string
  status: string
  priority: number
}

export type NavItem = {
  id: string
  label: string
  href: string
  sortOrder: number
  isExternal: boolean
  children?: NavItem[]
}
