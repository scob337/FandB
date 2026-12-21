import { requireDashboardUser } from '@/lib/dashboard-access'
import { redirect } from 'next/navigation'
import { ProfileForm } from '@/components/dashboard/profile-form'
import { getCachedDashboardProfile } from '@/lib/server/dashboard'

export const dynamic = 'force-dynamic'

export default async function ProfilePage() {
  const sessionUser = await requireDashboardUser()
  if (sessionUser.id === 'dev-dashboard-user') {
    return (
      <div>
        <h1 className="dash-page-title mt-0 mr-0 mb-6 ml-0 text-tone-182b2c text-size-22px-42d92f font-bold tracking-tracking-0-03em-60c858">الملف الشخصي الإداري</h1>
        <div className="dash-card bg-white border border-tone-e2e0d8 rounded-radius-8px py-5 px-6 max-w-profile-panel">
          <ProfileForm
            user={{
              name: sessionUser.name,
              username: 'developer',
              email: sessionUser.email,
              bio: 'بيئة التطوير',
              avatarUrl: null,
            }}
          />
          <p className="text-muted text-xs mt-3.5 mr-0 mb-0 ml-0">
            الدور الحالي: ADMIN
          </p>
        </div>
      </div>
    )
  }
  const user = await getCachedDashboardProfile(sessionUser.id)
  if (!user) redirect('/admin-portal/login')

  return (
    <div>
      <h1 className="dash-page-title mt-0 mr-0 mb-6 ml-0 text-tone-182b2c text-size-22px-42d92f font-bold tracking-tracking-0-03em-60c858">الملف الشخصي الإداري</h1>
      <div className="dash-card bg-white border border-tone-e2e0d8 rounded-radius-8px py-5 px-6 max-w-profile-panel">
        <ProfileForm user={user} />
        <p className="text-muted text-xs mt-3.5 mr-0 mb-0 ml-0">
          الدور الحالي: {user.roles.map((entry) => entry.role.name).join('، ') || 'ADMIN'}
        </p>
      </div>
    </div>
  )
}
