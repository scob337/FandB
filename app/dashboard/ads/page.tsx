// Advertisements Dashboard Page
import { AdminCrud } from '@/components/dashboard/admin-crud'
import {
  isPublicDashboardPreviewVisitor,
  requireDashboardPermission,
} from '@/lib/dashboard-access'
import { getCachedDashboardAds } from '@/lib/server/dashboard'

export const dynamic = 'force-dynamic'
export const metadata = {
  title: 'الإعلانات والرعايات',
}

export default async function AdsPage() {
  const publicPreview = await isPublicDashboardPreviewVisitor()
  if (!publicPreview) await requireDashboardPermission('advertisements.manage')
  const ads = await getCachedDashboardAds(publicPreview)

  return (
    <div>
      <h1 className="dash-page-title mt-0 mr-0 mb-6 ml-0 text-tone-182b2c text-size-22px-42d92f font-bold tracking-tracking-0-03em-60c858">إدارة الإعلانات والرعايات (Advertisements)</h1>
      <AdminCrud
        title="إعلان"
        endpoint="/api/v1/dashboard/ads"
        items={ads}
        fields={[
          { name: 'title', label: 'عنوان الإعلان', required: true },
          { name: 'titleAr', label: 'عنوان الإعلان بالعربية', nullable: true },
          { name: 'titleEn', label: 'Ad title in English', nullable: true },
          { name: 'descriptionAr', label: 'النص العربي للإعلان', type: 'textarea', nullable: true },
          { name: 'descriptionEn', label: 'English ad text', type: 'textarea', nullable: true },
          { name: 'imageUrl', label: 'صورة الإعلان', type: 'image', nullable: true, hint: 'مقاس مقترح: 1200×628 بكسل' },
          { name: 'targetUrl', label: 'رابط الوجهة', type: 'url' },
          { name: 'buttonTextAr', label: 'نص زر العربية', nullable: true },
          { name: 'buttonTextEn', label: 'English button text', nullable: true },
          { name: 'format', label: 'شكل الإعلان', type: 'select', required: true, options: [
            { value: 'BANNER', label: 'بانر أفقي' },
            { value: 'CARD', label: 'بطاقة إعلانية' },
            { value: 'SIDEBAR', label: 'شريط جانبي' },
            { value: 'INLINE', label: 'إعلان داخل المحتوى' },
            { value: 'POPUP', label: 'بوب آب / نافذة منبثقة' },
          ] },
          { name: 'placement', label: 'موضع الإعلان', type: 'select', required: true, options: [
            { value: 'HOMEPAGE_HERO', label: 'واجهة الرئيسية' },
            { value: 'HOMEPAGE_SIDEBAR', label: 'الشريط الجانبي' },
            { value: 'HOMEPAGE_POPUP', label: 'بوب آب الرئيسية' },
            { value: 'GLOBAL_POPUP', label: 'بوب آب عام لجميع الصفحات' },
            { value: 'CATEGORY_TOP', label: 'أعلى القسم' },
            { value: 'CATEGORY_SIDEBAR', label: 'جانب القسم' },
            { value: 'ARTICLE_TOP', label: 'أعلى المقال' },
            { value: 'ARTICLE_INLINE', label: 'داخل المقال' },
            { value: 'ARTICLE_SIDEBAR', label: 'جانب المقال' },
            { value: 'VIDEO', label: 'الفيديو' },
            { value: 'SPONSORSHIP', label: 'الرعاية' },
          ] },
          { name: 'status', label: 'الحالة', type: 'select', required: true, options: [
            { value: 'DRAFT', label: 'مسودة' },
            { value: 'ACTIVE', label: 'نشط' },
            { value: 'PAUSED', label: 'متوقف' },
            { value: 'EXPIRED', label: 'منتهي' },
          ] },
          { name: 'priority', label: 'الأولوية', type: 'number' },
          { name: 'startsAt', label: 'يبدأ العرض في', type: 'datetime-local', nullable: true },
          { name: 'endsAt', label: 'ينتهي العرض في', type: 'datetime-local', nullable: true },
        ]}
        columns={[
          { label: 'العنوان', key: 'title' },
          { label: 'الموضع', key: 'placement' },
          { label: 'الحالة', key: 'status' },
          ...(!publicPreview ? [
            { label: 'المشاهدات', key: 'impressions' },
            { label: 'النقرات', key: 'clicks' },
            { label: 'الأولوية', key: 'priority' },
          ] : []),
        ]}
        searchPlaceholder="البحث في الإعلانات..."
        emptyText="لا توجد إعلانات مسجلة"
        readOnly={publicPreview}
      />
    </div>
  )
}
