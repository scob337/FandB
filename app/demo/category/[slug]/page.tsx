import type { Metadata } from 'next'
import { DemoFrame } from '@/src/demo/DemoFrame'
import { DemoCategoryPage } from '@/src/demo/DemoViews'
import { getAllDemoCategories, getDemoCategoryBySlug, normalizeDemoLocale } from '@/src/demo/demoDataService'

export function generateStaticParams() {
  return getAllDemoCategories().map((category) => ({ slug: category.slug.ar }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const category = getDemoCategoryBySlug(slug, 'ar') ?? getDemoCategoryBySlug(slug, 'en')
  return category
    ? { title: category.name.ar, description: category.description.ar }
    : { title: "Mal & A'mal Demo" }
}

export default async function DemoCategoryRoute({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>
  searchParams: Promise<{ lang?: string }>
}) {
  const [{ slug }, { lang }] = await Promise.all([params, searchParams])
  const locale = normalizeDemoLocale(lang)
  return <DemoFrame locale={locale}><DemoCategoryPage slug={slug} locale={locale} /></DemoFrame>
}
