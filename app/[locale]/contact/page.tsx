import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { PublicLayout } from '@/layouts/public/public-layout'
import { ContactForm } from '@/features/contact/contact-form'
import type { Locale } from '@/lib/types'
import Image from 'next/image'
import { getPublicSiteContent } from '@/lib/server/site-content'

type ContactPageProps = { params: Promise<{ locale: string }> }

export async function generateMetadata({
  params,
}: ContactPageProps): Promise<Metadata> {
  const { locale } = await params
  if (!['ar', 'en'].includes(locale)) return {}
  const content = await getPublicSiteContent()
  return { title: content.copy['page.contact.title'][locale as Locale] }
}

export default async function ContactPage({ params }: ContactPageProps) {
  const { locale } = await params
  if (!['ar', 'en'].includes(locale)) notFound()
  const activeLocale = locale as Locale
  const content = await getPublicSiteContent()
  const copy = (key: keyof typeof content.copy) => content.copy[key][activeLocale]

  return (
    <PublicLayout locale={activeLocale}>
      <section className="page-container contact-page mx-auto max-680:[width:min(100%_-_36px,_520px)] max-768:[width:min(100%_-_28px,_1320px)] max-w-215 py-14 py-22">
        <p className="eyebrow m-0 font-bold uppercase">{copy('page.contact.eyebrow')}</p>
        <h1>{copy('page.contact.title')}</h1>
        {content.images.contact && (
          <Image
            src={content.images.contact}
            alt={copy('page.contact.title')}
            width={1200}
            height={560}
            unoptimized
            className="public-content-hero-image"
          />
        )}
        <p className="contact-intro max-w-170 mt-0 mr-0 mb-7 ml-0 text-ink-soft text-base leading-line-1-8-93ec1d">{copy('page.contact.description')}</p>
        <ContactForm locale={activeLocale} siteContent={content} />
      </section>
    </PublicLayout>
  )
}
