import { VideoGallery, type PublicVideo } from '@/features/videos/video-gallery'

export function VideoAside({
  locale,
  title,
  videos,
}: {
  locale: 'ar' | 'en'
  title: string
  videos: PublicVideo[]
}) {
  return (
    <aside className="video-aside sidebar-widget bg-white border border-tone-d9d7d0 rounded-radius-6px p-5">
      <h2 className="video-aside-title m-0 mb-4 text-16 font-bold">{title}</h2>
      <VideoGallery locale={locale} videos={videos} compact />
    </aside>
  )
}
