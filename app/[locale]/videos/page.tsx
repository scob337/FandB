// Public Videos Page
import type { Metadata } from 'next'
import type { Locale } from '@/lib/types'
import { VideoGallery } from '@/features/videos/video-gallery'
import { PublicLayout } from '@/layouts/public/public-layout'
import { getPublicSiteContent } from '@/lib/server/site-content'
import { getPublishedVideos } from '@/lib/server/public-data'
import { AdSlot } from '@/components/ads/ad-slot'
import { getPublicPageMetadata } from '@/lib/site-metadata'
import { PageBanner } from '@/features/pages/page-banner'

type PageProps = {
  params: Promise<{ locale: Locale }>
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { locale } = await params
  const content = await getPublicSiteContent()
  return getPublicPageMetadata(content, 'videos', locale)
}

export default async function VideosPage({ params }: PageProps) {
  const { locale } = await params
  const content = await getPublicSiteContent()

  const videos = await getPublishedVideos(locale)

  return (
    <PublicLayout locale={locale}>
      <div className="page-container mx-auto max-680:[width:min(100%_-_36px,_520px)] max-768:[width:min(100%_-_28px,_1320px)] pt-12 pb-20" >
        <PageBanner
          src={content.images.videos}
          alt={content.copy['page.videos.title'][locale]}
        />
        <div className="section-heading flex items-end justify-between gap-6 mb-7 max-680:items-end max-680:mb-5 mb-9" >
          <div>
            <p className="eyebrow section-overline m-0 font-bold uppercase mb-scale-9px-22be94">{content.copy['page.videos.eyebrow'][locale]}</p>
            <h1>{content.copy['page.videos.title'][locale]}</h1>
          </div>
        </div>
        <AdSlot placement="VIDEO" locale={locale} />

        <VideoGallery
          locale={locale}
          videos={videos.map((video) => ({
            id: video.id,
            title: video.translations[0]?.title ?? video.slug,
            description: video.translations[0]?.description ?? null,
            youtubeId: video.youtubeId,
            embedUrl: video.embedUrl,
            thumbnailUrl: video.thumbnailUrl,
            duration: video.duration,
          }))}
        />
      </div>
    </PublicLayout>
  )
}
