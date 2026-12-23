// Article detail page — server-rendered, full SEO
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getArticleBySlug } from '@/lib/server/articles'
import { PublicLayout } from '@/layouts/public/public-layout'
import { ArticleDetailPage } from '@/features/articles/article-detail-page'
import type { Locale } from '@/lib/types'
import { getActiveAdvertisements } from '@/lib/server/advertisements'
import { getPublicVideoAsideVideos } from '@/lib/server/public-data'
import { getVideoAsideSettings } from '@/lib/server/site-content'
import { toPublicVideo } from '@/lib/video'

type Props = {
  params: Promise<{ locale: string; slug: string }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params
  const article = await getArticleBySlug(slug, locale as Locale).catch(() => null)
  if (!article) return {}

  const { translation } = article
  return {
    title: translation.seoTitle ?? translation.title,
    description: translation.seoDesc ?? translation.excerpt ?? undefined,
    openGraph: {
      title: translation.title,
      description: translation.excerpt ?? undefined,
      type: 'article',
      publishedTime: article.publishedAt ?? undefined,
      images: article.featuredImage ? [article.featuredImage] : [],
    },
  }
}

export default async function ArticleRoute({ params }: Props) {
  const { locale, slug } = await params
  if (!['ar', 'en'].includes(locale)) notFound()
  const l = locale as Locale

  const article = await getArticleBySlug(slug, l).catch(() => null)
  if (!article) notFound()
  const advertisements = await getActiveAdvertisements([
    'ARTICLE_TOP',
    'ARTICLE_INLINE',
    'ARTICLE_SIDEBAR',
  ])
  const videoAsideSettings = await getVideoAsideSettings()
  const asideVideos =
    videoAsideSettings.enabled && videoAsideSettings.pages.article
      ? await getPublicVideoAsideVideos(l, {
          articleId: article.id,
          categoryId: article.categories[0]?.id,
          limit: videoAsideSettings.limit,
        })
      : []

  return (
    <PublicLayout locale={l}>
      <ArticleDetailPage
        locale={l}
        article={article}
        topAdvertisement={advertisements.ARTICLE_TOP ?? null}
        inlineAdvertisement={advertisements.ARTICLE_INLINE ?? null}
        sidebarAdvertisement={advertisements.ARTICLE_SIDEBAR ?? null}
        videoAsideSettings={videoAsideSettings}
        asideVideos={asideVideos.map((video) => toPublicVideo(video, l))}
      />
    </PublicLayout>
  )
}
