import { MetadataRoute } from 'next'
import prisma from '@/lib/db'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL ?? 'https://malaw3mal.com'

  let articleEntries: MetadataRoute.Sitemap = []
  let categoryEntries: MetadataRoute.Sitemap = []

  try {
    const articles = await prisma.articleTranslation.findMany({
      where: { status: 'PUBLISHED' },
      select: { locale: true, slug: true, updatedAt: true },
    })

    const categories = await prisma.category.findMany({
      where: { isActive: true },
      select: { slug: true, updatedAt: true },
    })

    articleEntries = articles.map((a: any) => ({
      url: `${baseUrl}/${a.locale}/article/${a.slug}`,
      lastModified: a.updatedAt,
      changeFrequency: 'weekly' as const,
      priority: 0.8,
    }))

    categoryEntries = categories.flatMap((c: any) => [
      {
        url: `${baseUrl}/ar/category/${c.slug}`,
        lastModified: c.updatedAt,
        changeFrequency: 'daily' as const,
        priority: 0.7,
      },
      {
        url: `${baseUrl}/en/category/${c.slug}`,
        lastModified: c.updatedAt,
        changeFrequency: 'daily' as const,
        priority: 0.7,
      },
    ])
  } catch {
  }

  return [
    {
      url: `${baseUrl}/ar`,
      lastModified: new Date(),
      changeFrequency: 'always' as const,
      priority: 1.0,
    },
    {
      url: `${baseUrl}/en`,
      lastModified: new Date(),
      changeFrequency: 'always' as const,
      priority: 1.0,
    },
    ...categoryEntries,
    ...articleEntries,
  ]
}
