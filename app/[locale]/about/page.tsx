// About Us / Static About Page
import type { Metadata } from 'next'
import type { Locale } from '@/lib/types'
import { PublicLayout } from '@/layouts/public/public-layout'
import { getPublicSiteContent } from '@/lib/server/site-content'
import Image from 'next/image'

type PageProps = {
  params: Promise<{ locale: Locale }>
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { locale } = await params
  const content = await getPublicSiteContent()
  return {
    title: content.copy['page.about.title'][locale],
    description:
      locale === 'ar'
        ? 'نبذة عن مجلة ومنصة مال وأعمال الاقتصادية'
        : "About Mal & A'mal Magazine and digital platform",
  }
}

export default async function AboutPage({ params }: PageProps) {
  const { locale } = await params
  const content = await getPublicSiteContent()
  const copy = (key: keyof typeof content.copy) => content.copy[key][locale]

  return (
    <PublicLayout locale={locale}>
      <div
        className="page-container mx-auto max-680:[width:min(100%_-_36px,_520px)] max-768:[width:min(100%_-_28px,_1320px)] pt-14 pb-24 max-w-210 ms-auto me-auto"
        
      >
        <p className="eyebrow m-0 font-bold uppercase mb-3" >
          {copy('page.about.eyebrow')}
        </p>
        <h1
          className="[font-size:clamp(32px,_5vw,_48px)] text-navy font-extrabold leading-tight mt-0 mr-0 mb-7 ml-0"
        >
          {copy('page.about.title')}
        </h1>
        {content.images.about && (
          <Image
            src={content.images.about}
            alt={copy('page.about.title')}
            width={1200}
            height={560}
            unoptimized
            className="public-content-hero-image"
          />
        )}

        <div
          className="text-ink text-lg leading-loose flex flex-col gap-6"
        >
          <p>
            {copy('page.about.introOne')}
          </p>

          <p>
            {copy('page.about.introTwo')}
          </p>

          <div
            className="bg-tone-ebe8e0 p-8 rounded-[6px] [border-inline-start:4px_solid_var(--accent)]"
          >
            <h2
              className="text-xl text-navy mt-0 mr-0 mb-3 ml-0 font-bold"
            >
              {copy('page.about.missionTitle')}
            </h2>
            <p
              className="m-0 text-base text-ink-soft"
            >
              {copy('page.about.missionDescription')}
            </p>
          </div>
        </div>
      </div>
    </PublicLayout>
  )
}
