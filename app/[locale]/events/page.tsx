// Public Events Page
import type { Metadata } from 'next'
import type { Locale } from '@/lib/types'
import { PublicLayout } from '@/layouts/public/public-layout'
import { getPublicSiteContent } from '@/lib/server/site-content'
import { getPublishedEvents } from '@/lib/server/public-data'
import Image from 'next/image'
import { AdSlot } from '@/components/ads/ad-slot'

type PageProps = {
  params: Promise<{ locale: Locale }>
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { locale } = await params
  const content = await getPublicSiteContent()
  return {
    title: content.copy['page.events.title'][locale],
    description:
      locale === 'ar'
        ? 'تغطية الفعاليات والمؤتمرات الاقتصادية'
        : 'Coverage of upcoming business and economic conferences',
  }
}

export default async function EventsPage({ params }: PageProps) {
  const { locale } = await params
  const isAr = locale === 'ar'
  const content = await getPublicSiteContent()

  const events = await getPublishedEvents(locale)

  return (
    <PublicLayout locale={locale}>
      <div className="page-container mx-auto max-680:[width:min(100%_-_36px,_520px)] max-768:[width:min(100%_-_28px,_1320px)] pt-12 pb-20" >
        <div className="section-heading flex items-end justify-between gap-6 mb-7 max-680:items-end max-680:mb-5 mb-9" >
          <div>
            <p className="eyebrow section-overline m-0 font-bold uppercase mb-scale-9px-22be94">{content.copy['page.events.eyebrow'][locale]}</p>
            <h1>{content.copy['page.events.title'][locale]}</h1>
          </div>
        </div>
        {content.images.events && (
          <Image
            src={content.images.events}
            alt={content.copy['page.events.title'][locale]}
            width={1200}
            height={560}
            unoptimized
            className="public-content-hero-image"
          />
        )}
        <AdSlot placement="SPONSORSHIP" locale={locale} />

        <div
          className="grid grid-cols-[repeat(auto-fill,_minmax(320px,_1fr))] gap-6"
        >
          {events.map((e) => {
            const t = e.translations?.[0]
            return (
              <div
                key={e.id}
                className="bg-white [border:1px_solid_var(--line)] rounded-[6px] p-6"
              >
                {e.imageUrl && (
                  <Image
                    src={e.imageUrl}
                    alt={t?.title || e.slug}
                    width={800}
                    height={450}
                    unoptimized
                    className="public-event-image"
                  />
                )}
                <p
                  className="eyebrow m-0 font-bold uppercase text-accent mb-2"
                  
                >
                  {new Date(e.startsAt).toLocaleDateString(
                    isAr ? 'ar-EG' : 'en-US',
                    { day: 'numeric', month: 'long', year: 'numeric' },
                  )}
                </p>
                <h3
                  className="mt-0 mr-0 mb-3 ml-0 text-xl text-navy font-bold"
                >
                  {t?.title || e.slug}
                </h3>
                {e.location && (
                  <p
                    className="mt-0 mr-0 mb-2 ml-0 text-13 text-muted"
                  >
                    📍 {e.location}
                  </p>
                )}
                {t?.description && (
                  <p
                    className="m-0 text-sm text-ink-soft [line-height:1.6]"
                  >
                    {t.description}
                  </p>
                )}
              </div>
            )
          })}
          {events.length === 0 && (
            <div
              className="col-span-full text-center p-15 text-muted"
            >
              {isAr
                ? 'لا توجد فعاليات مجدولة حالياً.'
                : 'No upcoming events scheduled at this moment.'}
            </div>
          )}
        </div>
      </div>
    </PublicLayout>
  )
}
