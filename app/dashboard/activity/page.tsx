// Activity Logs Dashboard Page
import { SearchableTable } from '@/components/dashboard/searchable-table'
import { requireDashboardPermission } from '@/lib/dashboard-access'
import { getCachedDashboardActivity } from '@/lib/server/dashboard'

export const dynamic = 'force-dynamic'
export const metadata = {
  title: 'سجل النشاط',
}

export default async function ActivityPage() {
  await requireDashboardPermission('activity_logs.read')
  const logs = await getCachedDashboardActivity()

  return (
    <div>
      <h1 className="dash-page-title mt-0 mr-0 mb-6 ml-0 text-tone-182b2c text-size-22px-42d92f font-bold tracking-tracking-0-03em-60c858">سجل النشاطات والأحداث (Audit Log)</h1>

      <SearchableTable
        rows={logs as unknown as Record<string, unknown>[]}
        searchFields={[(row) => row.action, (row) => (row.user as { name?: string } | null)?.name, (row) => row.entityType]}
        headers={['الإجراء (Action)', 'المستخدم', 'الكيان (Entity)', 'التاريخ والوقت']}
        placeholder="البحث في سجل النشاط..."
        emptyText="لا توجد سجلات نشاطات مسجلة بعد"
        renderRow={(row) => (
          <tr key={String(row.id)}>
            <td><code>{String(row.action)}</code></td>
            <td>{(row.user as { name?: string } | null)?.name || 'System'}</td>
            <td>{row.entityType ? `${String(row.entityType)} (${row.entityId ? String(row.entityId) : ''})` : '-'}</td>
            <td>{new Date(row.createdAt as string).toLocaleString('ar-EG')}</td>
          </tr>
        )}
      />
    </div>
  )
}
