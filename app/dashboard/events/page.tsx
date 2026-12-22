// Events Dashboard Page
import type { Prisma } from '@prisma/client'
import { SearchableTable } from '@/components/dashboard/searchable-table'
import { ContentCreateButton, ContentDeleteButton } from '@/components/dashboard/content-create-button'
import {
  isPublicDashboardPreviewVisitor,
  requireDashboardPermission,
} from '@/lib/dashboard-access'
import { getCachedDashboardEvents } from '@/lib/server/dashboard'

export const dynamic = 'force-dynamic'
export const metadata = {
  title: 'إدارة الفعاليات',
}

type EventRow = Prisma.EventGetPayload<{ include: { translations: true } }>

export default async function EventsDashboardPage() {
  const publicPreview = await isPublicDashboardPreviewVisitor()
  if (!publicPreview) await requireDashboardPermission('events.manage')
  let events: EventRow[] = []
  let databaseError = false
  try {
    events = await getCachedDashboardEvents(publicPreview)
  } catch {
    databaseError = true
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="dash-page-title mt-0 mr-0 mb-6 ml-0 text-tone-182b2c text-size-22px-42d92f font-bold tracking-tracking-0-03em-60c858">إدارة الفعاليات والمؤتمرات (Events)</h1>
        {!publicPreview && <ContentCreateButton kind="event" />}
      </div>
      <p className="dash-form-hint text-muted text-13 leading-line-1-7-58e6d3">الفعاليات المنشورة فقط تظهر للزوار. عند إنشاء فعالية جديدة يكون النشر مفعّلًا افتراضيًا، ويمكن إلغاءه لحفظها كمسودة.</p>
      {databaseError && <p className="dash-form-error mt-0 mr-0 mb-3 ml-0 rounded-radius-6px py-2 px-scale-10px-933cc7 text-xs" role="alert">تعذر تحميل الفعاليات من قاعدة البيانات.</p>}

      <SearchableTable
        rows={events}
        searchFields={[
          (row) => row.translations.find((translation) => translation.locale === 'ar')?.title,
          (row) => row.location,
          (row) => row.isOnline ? 'عبر الإنترنت' : 'حضوري',
        ]}
        headers={[
          'عنوان الفعالية',
          'المكان',
          'تاريخ البداية',
          'النوع',
          'الحالة',
          ...(!publicPreview ? ['الإجراءات'] : []),
        ]}
        placeholder="البحث في الفعاليات..."
        emptyText="لا توجد فعاليات مسجلة"
        renderRow={(row) => {
          const ar = row.translations.find((translation) => translation.locale === 'ar')?.title ?? '-'
          return (
            <tr key={String(row.id)}>
              <td className="font-semibold">{ar}</td>
              <td>{String(row.location || 'غير محدد')}</td>
              <td>{new Date(row.startsAt).toLocaleDateString('ar-EG')}</td>
              <td>{row.isOnline ? 'عبر الإنترنت' : 'حضوري'}</td>
              <td>
                <span className={`dash-badge  inline-flex items-center py-scale-3px-7a328e px-2 rounded-radius-20px text-10 font-semibold tracking-tracking-0-04em-a3adac${row.isPublished ? 'dash-badge-green' : 'dash-badge-gray'}`}>
                  {row.isPublished ? 'منشور' : 'مسودة'}
                </span>
              </td>
              {!publicPreview && (
                <td className="admin-crud-actions w-23 text-center whitespace-nowrap">
                  <ContentCreateButton
                    kind="event"
                    item={{
                      id: String(row.id),
                      slug: row.slug,
                      startsAt: row.startsAt,
                      endsAt: row.endsAt,
                      location: row.location,
                      imageUrl: row.imageUrl,
                      isOnline: row.isOnline,
                      isPublished: row.isPublished,
                      translations: row.translations.map(({ locale, title, description }) => ({
                        locale,
                        title,
                        description,
                      })),
                    }}
                  />
                  <ContentDeleteButton kind="event" id={String(row.id)} />
                </td>
              )}
            </tr>
          )
        }}
      />
    </div>
  )
}
