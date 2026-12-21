import type { Metadata } from 'next'
import { DemoFrame } from '@/src/demo/DemoFrame'
import { DemoArticlePage } from '@/src/demo/DemoViews'
import { getDemoArticles, normalizeDemoLocale } from '@/src/demo/demoDataService'

export function generateStaticParams() {
  const slugs = new Set([
    ...getDemoArticles({ locale: 'ar' }).map((article) => article.translations.ar.slug),
    ...getDemoArticles({ locale: 'en' }).map((article) => article.translations.en.slug),
  ])
  return [...slugs].map((slug) => ({ slug }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const article = [...getDemoArticles({ locale: 'ar' }), ...getDemoArticles({ locale: 'en' })]
    .find((item) => item.translations.ar.slug === slug || item.translations.en.slug === slug)
  if (!article) return { title: "Mal & A'mal Demo" }
  const translation = article.translations.ar.slug === slug
    ? article.translations.ar
    : article.translations.en
  return { title: translation.title, description: translation.excerpt }
}

export default async function DemoArticleRoute({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>
  searchParams: Promise<{ lang?: string }>
}) {
  const [{ slug }, { lang }] = await Promise.all([params, searchParams])
  const locale = normalizeDemoLocale(lang)
  return <DemoFrame locale={locale}><DemoArticlePage slug={slug} locale={locale} /></DemoFrame>
}
