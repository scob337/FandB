// Media Library Dashboard Page
import { MediaLibrary } from '@/components/dashboard/media-library'
import {
  isPublicDashboardPreviewVisitor,
  requireAnyDashboardPermission,
} from '@/lib/dashboard-access'
import { getCachedDashboardMedia } from '@/lib/server/dashboard'

export const dynamic = 'force-dynamic'
export const metadata = {
  title: 'مكتبة الوسائط',
}

export default async function MediaPage() {
  const publicPreview = await isPublicDashboardPreviewVisitor()
  const user = publicPreview
    ? null
    : await requireAnyDashboardPermission(['media.upload', 'media.delete'])
  const media = await getCachedDashboardMedia()

  return (
    <div>
      <h1 className="dash-page-title mt-0 mr-0 mb-6 ml-0 text-tone-182b2c text-size-22px-42d92f font-bold tracking-tracking-0-03em-60c858">مكتبة الوسائط (Media Library)</h1>
      <MediaLibrary
        media={media}
        readOnly={publicPreview}
        allowUpload={Boolean(user?.permissions.includes('*') || user?.permissions.includes('media.upload'))}
        allowDelete={Boolean(user?.permissions.includes('*') || user?.permissions.includes('media.delete'))}
      />
    </div>
  )
}
