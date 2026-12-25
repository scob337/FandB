// Settings Dashboard Page
import { SettingsForm } from '@/components/dashboard/settings-form'
import { requireDashboardPermission } from '@/lib/dashboard-access'
import { getCachedDashboardSettings } from '@/lib/server/dashboard'

export const dynamic = 'force-dynamic'
export const metadata = {
  title: 'إعدادات الموقع',
}

export default async function SettingsPage() {
  await requireDashboardPermission('settings.manage')
  const settings = await getCachedDashboardSettings()

  return (
    <div>
      <h1 className="dash-page-title mt-0 mr-0 mb-6 ml-0 text-tone-182b2c text-size-22px-42d92f font-bold tracking-tracking-0-03em-60c858">إعدادات الموقع (Site Settings)</h1>

      <div className="max-w-240">
        <div className="dash-card bg-white border border-tone-e2e0d8 rounded-radius-8px py-5 px-6">
          <SettingsForm settings={settings} />
        </div>
      </div>
    </div>
  )
}
