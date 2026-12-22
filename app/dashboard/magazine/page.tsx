// Magazine Archive Management Page
import type { Prisma } from '@prisma/client'
import { SearchableTable } from '@/components/dashboard/searchable-table'
import { ContentCreateButton, ContentDeleteButton } from '@/components/dashboard/content-create-button'
import {
  isPublicDashboardPreviewVisitor,
  requireAnyDashboardPermission,
} from '@/lib/dashboard-access'
import { getCachedDashboardMagazine } from '@/lib/server/dashboard'

export const dynamic = 'force-dynamic'
export const metadata = {
  title: 'أرشيف المجلة',
}

type MagazineIssueRow = Prisma.MagazineIssueGetPayload<{ include: { translations: true } }>

export default async function MagazineDashboardPage() {
  const publicPreview = await isPublicDashboardPreviewVisitor()
  if (!publicPreview) {
    await requireAnyDashboardPermission(['magazine.manage', 'pdf_archives.manage'])
  }
  let issues: MagazineIssueRow[] = []
  let databaseError = false
  try {
    issues = await getCachedDashboardMagazine(publicPreview)
  } catch {
    databaseError = true
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="dash-page-title mt-0 mr-0 mb-6 ml-0 text-tone-182b2c text-size-22px-42d92f font-bold tracking-tracking-0-03em-60c858">أرشيف الأعداد المطبوعة والرقمية (Magazine Archive)</h1>
        {!publicPreview && <ContentCreateButton kind="magazine" />}
      </div>
      {databaseError && <p className="dash-form-error mt-0 mr-0 mb-3 ml-0 rounded-radius-6px py-2 px-scale-10px-933cc7 text-xs" role="alert">تعذر تحميل الأعداد من قاعدة البيانات.</p>}

      <SearchableTable
        rows={issues}
        searchFields={[
          (row) => row.issueNumber,
          (row) => row.translations.find((translation) => translation.locale === 'ar')?.title,
          (row) => row.translations.find((translation) => translation.locale === 'en')?.title,
        ]}
        headers={[
          'رقم العدد',
          'عنوان العدد (عربي)',
          'عنوان العدد (إنجليزي)',
          'رابط PDF',
          'تاريخ النشر',
          ...(!publicPreview ? ['الإجراءات'] : []),
        ]}
        placeholder="البحث في أرشيف المجلة..."
        emptyText="لا توجد أعداد مؤرشفة حتى الآن"
        renderRow={(row) => {
          const ar = row.translations.find((translation) => translation.locale === 'ar')?.title ?? '-'
          const en = row.translations.find((translation) => translation.locale === 'en')?.title ?? '-'
          return (
            <tr key={String(row.id)}>
              <td className="font-bold">#{String(row.issueNumber)}</td>
              <td>{ar}</td>
              <td>{en}</td>
              <td>{row.pdfUrl ? <a href={String(row.pdfUrl)} target="_blank" rel="noreferrer" className="text-tone-a53c31">تحميل PDF</a> : '-'}</td>
              <td>{row.publishedAt ? new Date(row.publishedAt).toLocaleDateString('ar-EG') : 'مسودة'}</td>
              {!publicPreview && (
                <td className="admin-crud-actions w-23 text-center whitespace-nowrap">
                  <ContentCreateButton
                    kind="magazine"
                    item={{
                      id: String(row.id),
                      issueNumber: Number(row.issueNumber),
                      coverUrl: row.coverUrl,
                      pdfUrl: row.pdfUrl,
                      publishedAt: row.publishedAt,
                      translations: row.translations.map(({ locale, title, excerpt }) => ({
                        locale,
                        title,
                        excerpt,
                      })),
                    }}
                  />
                  <ContentDeleteButton kind="magazine" id={String(row.id)} />
                </td>
              )}
            </tr>
          )
        }}
      />
    </div>
  )
}
