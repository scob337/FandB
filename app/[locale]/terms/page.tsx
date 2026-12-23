import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { LegalPage } from '@/features/pages/legal-page'
import { PublicLayout } from '@/layouts/public/public-layout'
import { getPublicSiteContent } from '@/lib/server/site-content'
import type { Locale } from '@/lib/types'
import { getPublicPageMetadata } from '@/lib/site-metadata'

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params
  const content = await getPublicSiteContent()
  return getPublicPageMetadata(content, 'terms', locale === 'en' ? 'en' : 'ar')
}

export default async function TermsPage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  if (locale !== 'ar' && locale !== 'en') notFound()
  const content = await getPublicSiteContent()
  return (
    <PublicLayout locale={locale as Locale}>
      <LegalPage
        locale={locale as Locale}
        title={content.copy['page.terms.title']}
        body={content.copy['page.terms.body']}
        banner={content.images.terms}
      />
    </PublicLayout>
  )
}
