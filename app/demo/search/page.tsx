import type { Metadata } from 'next'
import { DemoFrame } from '@/src/demo/DemoFrame'
import { DemoSearch } from '@/src/demo/DemoViews'
import { normalizeDemoLocale } from '@/src/demo/demoDataService'

export const metadata: Metadata = { title: 'Search | Mal & A’mal Demo' }

export default async function DemoSearchRoute({
  searchParams,
}: {
  searchParams: Promise<{ lang?: string; q?: string }>
}) {
  const { lang, q } = await searchParams
  const locale = normalizeDemoLocale(lang)
  return <DemoFrame locale={locale}><DemoSearch locale={locale} query={q?.trim() ?? ''} /></DemoFrame>
}
