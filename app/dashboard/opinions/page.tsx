// Opinions Dashboard Page — manages homepage opinion slider items
import { AdminCrud } from '@/components/dashboard/admin-crud'
import {
  isPublicDashboardPreviewVisitor,
  requireDashboardPermission,
} from '@/lib/dashboard-access'
import { getOpinions } from '@/lib/server/site-content'

export const dynamic = 'force-dynamic'
export const metadata = {
  title: 'الآراء',
}

export default async function OpinionsPage() {
  const publicPreview = await isPublicDashboardPreviewVisitor()
  if (!publicPreview) await requireDashboardPermission('page_content.manage')
  const opinions = await getOpinions()

  const items = opinions.map((item) => ({
    ...item,
    titleAr: item.title.ar,
    titleEn: item.title.en,
  }))

  return (
    <div>
      <h1 className="dash-page-title mt-0 mr-0 mb-6 ml-0 text-tone-182b2c text-size-22px-42d92f font-bold tracking-tracking-0-03em-60c858">الآراء (Opinions)</h1>
      <p className="dash-form-hint text-muted text-13 leading-line-1-7-58e6d3 mb-4">
        الآراء المعروضة في سلايدر قسم الآراء بالصفحة الرئيسية. رتّبها حسب الأولوية وفعّل أو عطّل ظهورها.
      </p>
      <AdminCrud
        title="رأي"
        endpoint="/api/v1/dashboard/opinions"
        items={items}
        readOnly={publicPreview}
        searchPlaceholder="ابحث في الآراء..."
        emptyText="لا توجد آراء بعد"
        fields={[
          { name: 'titleAr', label: 'عنوان الرأي (عربي)', type: 'textarea', required: true, createRequired: true },
          { name: 'titleEn', label: 'Opinion title (English)', type: 'textarea' },
          { name: 'authorName', label: 'اسم الكاتب', type: 'text' },
          { name: 'authorRole', label: 'صفة الكاتب / الجهة', type: 'text' },
          { name: 'imageUrl', label: 'صورة الكاتب (اختياري)', type: 'image', hint: 'مقاس مقترح: 400×400 بكسل (صورة مربعة)' },
          { name: 'sortOrder', label: 'الترتيب', type: 'number' },
          { name: 'enabled', label: 'ظاهر في السلايدر', type: 'checkbox', defaultChecked: true },
        ]}
        columns={[
          { label: 'الرأي', key: 'titleAr' },
          { label: 'الكاتب', key: 'authorName' },
          { label: 'الترتيب', key: 'sortOrder' },
          { label: 'الحالة', key: 'enabled' },
        ]}
      />
    </div>
  )
}
