import mockData from './mock-data.json'

export type DemoLocale = 'ar' | 'en'
export type DemoLocalized = Record<DemoLocale, string>

type MockCategory = {
  id: string
  slug: DemoLocalized
  name: DemoLocalized
  description: DemoLocalized
  parentId: string | null
  order: number
  showInNavbar: boolean
  isFeatured: boolean
  isActive: boolean
}

export type DemoCategory = MockCategory & { children: DemoCategory[] }

export type DemoArticle = (typeof mockData.articles)[number]
export type DemoIssue = (typeof mockData.issues)[number]
export type DemoAd = (typeof mockData.ads)[number]

const categories = mockData.categories as MockCategory[]

export function normalizeDemoLocale(locale?: string): DemoLocale {
  return locale === 'en' ? 'en' : 'ar'
}

export function getCategoryTree(locale: DemoLocale, navbarOnly = false): DemoCategory[] {
  const active = categories.filter((category) => category.isActive)
  const byId = new Map<string, DemoCategory>(
    active.map((category) => [category.id, { ...category, children: [] }]),
  )

  for (const category of byId.values()) {
    if (category.parentId) {
      byId.get(category.parentId)?.children.push(category)
    }
  }

  return [...byId.values()]
    .filter((category) => category.parentId === null && (!navbarOnly || category.showInNavbar))
    .sort((a, b) => a.order - b.order)
    .map((category) => ({
      ...category,
      children: category.children
        .filter((child) => !navbarOnly || child.showInNavbar)
        .sort((a, b) => a.order - b.order),
    }))
}

export function getAllDemoCategories(): MockCategory[] {
  return categories
    .filter((category) => category.isActive)
    .sort((a, b) => a.order - b.order)
    .map((category) => ({ ...category }))
}

export function getDemoCategoryBySlug(slug: string, locale: DemoLocale): DemoCategory | null {
  const category = categories.find((item) => item.isActive && item.slug[locale] === slug)
  if (!category) return null
  const tree = getCategoryTree(locale)
  const find = (items: DemoCategory[]): DemoCategory | undefined => {
    for (const item of items) {
      if (item.id === category.id) return item
      const nested = find(item.children)
      if (nested) return nested
    }
    return undefined
  }
  return find(tree) ?? null
}

function compareArticles(a: DemoArticle, b: DemoArticle): number {
  return (
    b.priority - a.priority ||
    new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
  )
}

export function getDemoArticles(options: {
  locale: DemoLocale
  categorySlug?: string
  categoryIds?: string[]
  priority?: number
  featured?: boolean
  search?: string
  limit?: number
}): DemoArticle[] {
  const query = options.search?.trim().toLocaleLowerCase(options.locale)
  const category = options.categorySlug
    ? categories.find((item) => item.slug[options.locale] === options.categorySlug)
    : undefined
  if (options.categorySlug && !category) return []

  const articles = (mockData.articles as DemoArticle[])
    .filter((article) => article.status === 'PUBLISHED')
    .filter((article) => !category || article.categoryIds.includes(category.id))
    .filter(
      (article) =>
        !options.categoryIds?.length ||
        options.categoryIds.some((id) => article.categoryIds.includes(id)),
    )
    .filter((article) => options.priority === undefined || article.priority === options.priority)
    .filter((article) => options.featured === undefined || article.isFeatured === options.featured)
    .filter((article) => {
      if (!query) return true
      const translation = article.translations[options.locale]
      return `${translation.title} ${translation.excerpt} ${translation.content.join(' ')}`
        .toLocaleLowerCase(options.locale)
        .includes(query)
    })
    .sort(compareArticles)

  return options.limit ? articles.slice(0, options.limit) : articles
}

export function getDemoArticleBySlug(slug: string, locale: DemoLocale): DemoArticle | null {
  return (
    (mockData.articles as DemoArticle[]).find(
      (article) =>
        article.status === 'PUBLISHED' && article.translations[locale].slug === slug,
    ) ?? null
  )
}

export function getDemoIssues(locale: DemoLocale): Array<DemoIssue & { translation: DemoIssue['translations'][DemoLocale] }> {
  return [...(mockData.issues as DemoIssue[])]
    .sort((a, b) => b.issueNumber - a.issueNumber)
    .map((issue) => ({ ...issue, translation: issue.translations[locale] }))
}

export function getDemoAds(
  placement: string,
  at = new Date(),
): Array<DemoAd> {
  const timestamp = at.getTime()
  return (mockData.ads as DemoAd[])
    .filter((ad) => ad.placement === placement && ad.status === 'ACTIVE')
    .filter((ad) => !ad.startsAt || new Date(ad.startsAt).getTime() <= timestamp)
    .filter((ad) => !ad.endsAt || new Date(ad.endsAt).getTime() >= timestamp)
    .sort((a, b) => b.priority - a.priority)
}

export function getDemoPage(slug: string, locale: DemoLocale) {
  return mockData.pages.find((page) => page.slug === slug && page.isPublished)?.translations[locale] ?? null
}

export function getDemoCategoryName(categoryId: string, locale: DemoLocale): string {
  const category = categories.find((item) => item.id === categoryId)
  return category?.name[locale] ?? ''
}

export function getDemoArticleById(id: string): DemoArticle | null {
  return (mockData.articles as DemoArticle[]).find((article) => article.id === id) ?? null
}
