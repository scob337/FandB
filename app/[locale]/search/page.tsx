// Search page
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getArticles } from '@/lib/server/articles'
import { PublicLayout } from '@/layouts/public/public-layout'
import { SearchPage } from '@/features/search/search-page'
import type { Locale } from '@/lib/types'
import { getVideoAsideSettings } from '@/lib/server/site-content'
import { getPublicVideoAsideVideos } from '@/lib/server/public-data'
import { toPublicVideo } from '@/lib/video'

type Props = {
  params: Promise<{ locale: string }>
  searchParams: Promise<{ q?: string; page?: string }>
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params
  return { title: locale === 'ar' ? 'بحث' : 'Search' }
}

export default async function SearchRoute({ params, searchParams }: Props) {
  const { locale } = await params
  const { q, page: pageStr } = await searchParams
  if (!['ar', 'en'].includes(locale)) notFound()
  const l = locale as Locale
  const page = Number(pageStr ?? 1)

  const query = q?.trim().slice(0, 100) ?? ''
  const videoAsideSettings = await getVideoAsideSettings()
  const asideVideoRows =
    videoAsideSettings.enabled && videoAsideSettings.pages.listing
      ? await getPublicVideoAsideVideos(l, { limit: videoAsideSettings.limit })
      : []
  let result = null
  let resultError = false
  if (query) {
    try {
      result = await getArticles({ locale: l, search: query, page })
    } catch {
      resultError = true
    }
  }

  return (
    <PublicLayout locale={l}>
      <SearchPage
        locale={l}
        query={query}
        result={result}
        resultError={resultError}
        page={page}
        videoAsideSettings={videoAsideSettings}
        asideVideos={asideVideoRows.map((video) => toPublicVideo(video, l))}
      />
    </PublicLayout>
  )
}
