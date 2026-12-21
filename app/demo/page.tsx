import type { Metadata } from 'next'
import { DemoFrame } from '@/src/demo/DemoFrame'
import { DemoHome } from '@/src/demo/DemoViews'
import { normalizeDemoLocale } from '@/src/demo/demoDataService'

export const metadata: Metadata = {
  title: "Mal & A'mal | Demo",
  description: 'Bilingual database-free preview of the Mal & A’mal business magazine.',
}

export default async function DemoHomeRoute({
  searchParams,
}: {
  searchParams: Promise<{ lang?: string }>
}) {
  const { lang } = await searchParams
  const locale = normalizeDemoLocale(lang)
  return <DemoFrame locale={locale}><DemoHome locale={locale} /></DemoFrame>
}
