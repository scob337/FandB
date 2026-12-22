import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { PublicLayout } from '@/layouts/public/public-layout'
import { ContactForm } from '@/features/contact/contact-form'
import type { Locale } from '@/lib/types'
import Image from 'next/image'
import { Mail } from 'lucide-react'
import { getPublicSiteContent } from '@/lib/server/site-content'
import { getPublicPageMetadata } from '@/lib/site-metadata'

type ContactPageProps = { params: Promise<{ locale: string }> }

export async function generateMetadata({
  params,
}: ContactPageProps): Promise<Metadata> {
  const { locale } = await params
  if (!['ar', 'en'].includes(locale)) return {}
  const content = await getPublicSiteContent()
  return getPublicPageMetadata(content, 'contact', locale as Locale)
}

export default async function ContactPage({ params }: ContactPageProps) {
  const { locale } = await params
  if (!['ar', 'en'].includes(locale)) notFound()
  const activeLocale = locale as Locale
  const isArabic = activeLocale === 'ar'
  const content = await getPublicSiteContent()
  const copy = (key: keyof typeof content.copy) => content.copy[key][activeLocale]

  return (
    <PublicLayout locale={activeLocale}>
      <section className="page-container contact-page mx-auto max-680:[width:min(100%_-_36px,_520px)] max-768:[width:min(100%_-_28px,_1320px)]">
        <header className="contact-page-header">
          <p className="contact-page-eyebrow">{copy('page.contact.eyebrow')}</p>
          <h1>{copy('page.contact.title')}</h1>
          <p className="contact-intro">{copy('page.contact.description')}</p>
        </header>

        <div className="contact-page-grid">
          <div className="contact-form-panel">
            <div className="contact-form-heading">
              <span>{isArabic ? 'نموذج التواصل' : 'CONTACT FORM'}</span>
              <h2>{isArabic ? 'اكتب لنا رسالتك' : 'Send us a message'}</h2>
            </div>
            <ContactForm locale={activeLocale} siteContent={content} />
          </div>

          <aside className="contact-info-panel">
            {content.images.contact && (
              <Image
                src={content.images.contact}
                alt={copy('page.contact.title')}
                width={1200}
                height={560}
                unoptimized
                className="contact-info-image"
              />
            )}
            <div className="contact-info-content">
              <span className="contact-info-eyebrow">
                {isArabic ? 'قنوات التواصل' : 'GET IN TOUCH'}
              </span>
              <h2>{isArabic ? 'تواصل مع غرفة الأخبار' : 'Contact the newsroom'}</h2>
              <p>
                {isArabic
                  ? 'أرسل تفاصيل استفسارك وسنعمل على توجيهه إلى القسم المناسب.'
                  : 'Share the details of your enquiry and we will route it to the right team.'}
              </p>
              <a className="contact-email-card" href="mailto:editorial@malaw3mal.com">
                <Mail size={20} aria-hidden="true" />
                <span>
                  <small>{isArabic ? 'البريد التحريري' : 'Editorial email'}</small>
                  <strong>editorial@malaw3mal.com</strong>
                </span>
              </a>
            </div>
          </aside>
        </div>
      </section>
    </PublicLayout>
  )
}
