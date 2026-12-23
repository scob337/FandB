import type { Locale } from '@/lib/types'
import type { LocalizedCopy } from '@/lib/site-content'
import { PageBanner } from '@/features/pages/page-banner'

type LegalSection = {
  title: LocalizedCopy
  body: LocalizedCopy
}

export function LegalPage({
  locale,
  title,
  body,
  sections,
  banner,
}: {
  locale: Locale
  title: LocalizedCopy
  body: LocalizedCopy
  sections?: LegalSection[]
  banner?: string
}) {
  return (
    <main className="page-container mx-auto max-w-4xl px-5 py-12" dir={locale === 'ar' ? 'rtl' : 'ltr'}>
      {banner && <PageBanner src={banner} alt={title[locale]} />}
      <article className="rounded-lg border border-tone-d9d7d0 bg-white p-8">
        <h1 className="legal-page-title mb-6 text-3xl font-bold">{title[locale]}</h1>
        <p className="whitespace-pre-wrap leading-8">{body[locale]}</p>
        {sections?.filter((section) => section.body[locale].trim()).map((section) => (
          <section className="mt-8 border-t border-tone-e8e5dc pt-6" key={section.title.ar}>
            <h2 className="mb-3 text-xl font-bold">{section.title[locale]}</h2>
            <p className="whitespace-pre-wrap leading-8">{section.body[locale]}</p>
          </section>
        ))}
      </article>
    </main>
  )
}
