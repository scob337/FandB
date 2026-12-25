// Categories Dashboard Page
import { AdminCrud } from '@/components/dashboard/admin-crud'
import {
  isPublicDashboardPreviewVisitor,
  requireDashboardPermission,
} from '@/lib/dashboard-access'
import { getCachedDashboardCategories } from '@/lib/server/dashboard'
import type { Prisma } from '@prisma/client'

export const dynamic = 'force-dynamic'
export const metadata = {
  title: 'إدارة الأقسام',
}

type CategoryRow = Prisma.CategoryGetPayload<{
  include: {
    translations: true
    _count: { select: { articles: true } }
  }
}>

export default async function CategoriesPage() {
  const publicPreview = await isPublicDashboardPreviewVisitor()
  const user = publicPreview ? null : await requireDashboardPermission('categories.manage')
  let categories: CategoryRow[] = []
  let databaseError = false
  try {
    categories = await getCachedDashboardCategories(publicPreview)
    if (user && !user.permissions.includes('*')) {
      categories = categories.filter((category) => user.categoryIds.includes(category.id))
    }
  } catch {
    databaseError = true
  }

  const topLevelCategories = categories.filter((category) => category.parentId === null)
  return (
    <div>
      <h1 className="dash-page-title mt-0 mr-0 mb-6 ml-0 text-tone-182b2c text-size-22px-42d92f font-bold tracking-tracking-0-03em-60c858">إدارة الأقسام (Categories)</h1>
      {databaseError && (
        <p className="dash-form-error mt-0 mr-0 mb-3 ml-0 rounded-radius-6px py-2 px-scale-10px-933cc7 text-xs" role="alert">
          تعذر الاتصال بقاعدة البيانات. راجع إعداد DATABASE_URL واتصال PostgreSQL قبل إضافة الأقسام.
        </p>
      )}
      <AdminCrud
        title="قسم"
        endpoint="/api/v1/dashboard/categories"
        items={categories.map((category) => ({
          ...category,
          nameAr: category.translations.find((translation) => translation.locale === 'ar')?.name ?? '',
          nameEn: category.translations.find((translation) => translation.locale === 'en')?.name ?? '',
          descAr: category.translations.find((translation) => translation.locale === 'ar')?.description ?? '',
          descEn: category.translations.find((translation) => translation.locale === 'en')?.description ?? '',
          heroEyebrowAr: category.translations.find((translation) => translation.locale === 'ar')?.heroEyebrow ?? '',
          heroEyebrowEn: category.translations.find((translation) => translation.locale === 'en')?.heroEyebrow ?? '',
          parentLabel: category.parentId
            ? categories.find((parent) => parent.id === category.parentId)?.translations.find((translation) => translation.locale === 'ar')?.name ?? category.parentId
            : 'تصنيف رئيسي',
        }))}
        fields={[
          { name: 'nameAr', label: 'الاسم بالعربية', required: true },
          { name: 'nameEn', label: 'الاسم بالإنجليزية', required: true },
          { name: 'descAr', label: 'وصف القسم بالعربية', type: 'textarea' },
          { name: 'descEn', label: 'وصف القسم بالإنجليزية', type: 'textarea' },
          { name: 'heroEyebrowAr', label: 'شارة الهيرو بالعربية' },
          { name: 'heroEyebrowEn', label: 'شارة الهيرو بالإنجليزية' },
          { name: 'bannerImage', label: 'صورة بانر القسم', type: 'image', nullable: true, hint: 'مقاس مقترح: 1920×640 بكسل (بانر عريض)' },
          { name: 'slug', label: 'الرابط المختصر', required: true },
          {
            name: 'parentId',
            label: 'نوع التصنيف / التصنيف الرئيسي',
            type: 'select',
            nullable: true,
            excludeCurrentItem: true,
            options: [
              { value: '', label: 'تصنيف رئيسي (بدون تصنيف أب)' },
              ...topLevelCategories.map((category) => ({
                value: category.id,
                label: `تصنيف فرعي تحت: ${category.translations.find((translation) => translation.locale === 'ar')?.name ?? category.slug}`,
              })),
            ],
          },
          { name: 'sortOrder', label: 'الترتيب', type: 'number' },
          {
            name: 'isActive',
            label: 'القسم نشط',
            type: 'checkbox',
            defaultChecked: true,
          },
        ]}
        columns={[
          { label: 'الترتيب', key: 'sortOrder' },
          { label: 'الاسم العربي', key: 'nameAr' },
          { label: 'الاسم الإنجليزي', key: 'nameEn' },
          { label: 'النوع / التصنيف الرئيسي', key: 'parentLabel' },
          { label: 'الرابط', key: 'slug' },
          ...(!publicPreview
            ? [
                { label: 'المقالات', key: '_count.articles' },
                { label: 'الحالة', key: 'isActive' },
              ]
            : []),
        ]}
        searchPlaceholder="البحث في الأقسام..."
        emptyText="لا توجد أقسام حتى الآن"
        readOnly={publicPreview}
      />
    </div>
  )
}
