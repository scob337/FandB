import type { Metadata } from 'next'
import { DemoFrame } from '@/src/demo/DemoFrame'
import { DemoArchive } from '@/src/demo/DemoViews'
import { normalizeDemoLocale } from '@/src/demo/demoDataService'

export const metadata: Metadata = {
  title: 'Magazine Archive | Mal & A’mal Demo',
  description: 'Browse sample bilingual digital issues from the Mal & A’mal archive.',
}

export default async function DemoArchiveRoute({
  searchParams,
}: {
  searchParams: Promise<{ lang?: string }>
}) {
  const { lang } = await searchParams
  const locale = normalizeDemoLocale(lang)
  return <DemoFrame locale={locale}><DemoArchive locale={locale} /></DemoFrame>
}
