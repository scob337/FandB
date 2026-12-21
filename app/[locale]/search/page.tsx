// Search page
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getArticles } from '@/lib/server/articles'
import { PublicLayout } from '@/layouts/public/public-layout'
import { SearchPage } from '@/features/search/search-page'
import type { Locale } from '@/lib/types'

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

  const result = q
    ? await getArticles({ locale: l, search: q, page }).catch(() => null)
    : null

  return (
    <PublicLayout locale={l}>
      <SearchPage locale={l} query={q ?? ''} result={result} page={page} />
    </PublicLayout>
  )
}
