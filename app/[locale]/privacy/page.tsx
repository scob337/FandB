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
  return getPublicPageMetadata(content, 'privacy', locale === 'en' ? 'en' : 'ar')
}

export default async function PrivacyPage({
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
        title={content.copy['page.privacy.title']}
        body={content.copy['page.privacy.body']}
        banner={content.images.privacy}
        sections={[
          { title: { ar: 'البيانات التي نجمعها', en: 'Information We Collect' }, body: content.copy['page.privacy.collection'] },
          { title: { ar: 'كيفية استخدام البيانات', en: 'How We Use Information' }, body: content.copy['page.privacy.usage'] },
          { title: { ar: 'ملفات تعريف الارتباط', en: 'Cookies' }, body: content.copy['page.privacy.cookies'] },
          { title: { ar: 'مشاركة البيانات', en: 'Sharing Information' }, body: content.copy['page.privacy.sharing'] },
          { title: { ar: 'حماية البيانات', en: 'Data Security' }, body: content.copy['page.privacy.security'] },
          { title: { ar: 'حقوق الزوار والتحديثات', en: 'Your Rights and Policy Updates' }, body: content.copy['page.privacy.rights'] },
          { title: { ar: 'التواصل بشأن الخصوصية', en: 'Privacy Contact' }, body: content.copy['page.privacy.contact'] },
        ]}
      />
    </PublicLayout>
  )
}
