import { DemoFrame } from '@/src/demo/DemoFrame'
import { DemoStaticPage } from '@/src/demo/DemoViews'
import { normalizeDemoLocale } from '@/src/demo/demoDataService'

export default async function DemoContactRoute({
  searchParams,
}: {
  searchParams: Promise<{ lang?: string }>
}) {
  const { lang } = await searchParams
  const locale = normalizeDemoLocale(lang)
  return <DemoFrame locale={locale}><DemoStaticPage slug="contact" locale={locale} /></DemoFrame>
}
