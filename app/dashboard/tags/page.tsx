// Tags Dashboard Page
import { AdminCrud } from '@/components/dashboard/admin-crud'
import {
  isPublicDashboardPreviewVisitor,
  requireDashboardPermission,
} from '@/lib/dashboard-access'
import { getCachedDashboardTags } from '@/lib/server/dashboard'

export const dynamic = 'force-dynamic'
export const metadata = {
  title: 'إدارة الوسوم',
}

export default async function TagsPage() {
  const publicPreview = await isPublicDashboardPreviewVisitor()
  if (!publicPreview) await requireDashboardPermission('tags.manage')
  const tags = await getCachedDashboardTags()

  return (
    <div>
      <h1 className="dash-page-title mt-0 mr-0 mb-6 ml-0 text-tone-182b2c text-size-22px-42d92f font-bold tracking-tracking-0-03em-60c858">إدارة الوسوم (Tags)</h1>
      <AdminCrud
        title="وسم"
        endpoint="/api/v1/dashboard/tags"
        items={tags}
        fields={[
          { name: 'nameAr', label: 'الوسم بالعربية', required: true },
          { name: 'nameEn', label: 'الوسم بالإنجليزية', required: true },
          { name: 'slug', label: 'الرابط المختصر', required: true },
        ]}
        columns={[
          { label: 'الوسم العربي', key: 'nameAr' },
          { label: 'الوسم الإنجليزي', key: 'nameEn' },
          { label: 'الرابط', key: 'slug' },
          { label: 'المقالات', key: '_count.articles' },
        ]}
        searchPlaceholder="البحث في الوسوم..."
        emptyText="لا توجد وسوم مضافة"
        readOnly={publicPreview}
      />
    </div>
  )
}
