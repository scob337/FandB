// Settings Dashboard Page
import { SettingsForm } from '@/components/dashboard/settings-form'
import { PublicContentForm } from '@/components/dashboard/public-content-form'
import { requireDashboardPermission } from '@/lib/dashboard-access'
import { getPublicSiteContent } from '@/lib/server/site-content'
import { getCachedDashboardSettings } from '@/lib/server/dashboard'

export const dynamic = 'force-dynamic'
export const metadata = {
  title: 'إعدادات الموقع',
}

export default async function SettingsPage() {
  const user = await requireDashboardPermission('settings.manage')
  const [publicContent, settings] = await Promise.all([
    getPublicSiteContent(),
    getCachedDashboardSettings(),
  ])

  return (
    <div>
      <h1 className="dash-page-title mt-0 mr-0 mb-6 ml-0 text-tone-182b2c text-size-22px-42d92f font-bold tracking-tracking-0-03em-60c858">إعدادات الموقع (Site Settings)</h1>

      <div className="max-w-240">
        <div className="dash-card bg-white border border-tone-e2e0d8 rounded-radius-8px py-5 px-6">
          <SettingsForm settings={settings} />
        </div>
        {(user.permissions.includes('*') || user.permissions.includes('page_content.manage')) && (
        <section className="dash-card bg-white border border-tone-e2e0d8 rounded-radius-8px py-5 px-6 mt-6" >
          <h2 className="dash-section-title">محتوى الموقع العام</h2>
          <p className="dash-form-hint text-muted text-13 leading-line-1-7-58e6d3">
            عدّل النصوص التحريرية والعناوين وروابط الفوتر. محتوى المقالات والفعاليات
            والأعداد والفيديوهات يظل مُدارًا من أقسامه الخاصة.
          </p>
          <PublicContentForm initialContent={publicContent} />
        </section>
        )}
      </div>
    </div>
  )
}
