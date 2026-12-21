// Users & Permissions Dashboard Page
import { AdminCrud } from '@/components/dashboard/admin-crud'
import { requireDashboardUser } from '@/lib/dashboard-access'
import { getCachedDashboardUsers } from '@/lib/server/dashboard'

export const dynamic = 'force-dynamic'
export const metadata = {
  title: 'المستخدمون والأدوار',
}

export default async function UsersPage() {
  await requireDashboardUser()
  const users = await getCachedDashboardUsers()

  return (
    <div>
      <h1 className="dash-page-title mt-0 mr-0 mb-6 ml-0 text-tone-182b2c text-size-22px-42d92f font-bold tracking-tracking-0-03em-60c858">المستخدمون والأدوار (Users & Roles)</h1>
      <AdminCrud
        title="مستخدم"
        endpoint="/api/v1/dashboard/users"
        items={users.map((user) => ({
          ...user,
          roleName: user.roles?.[0]?.role?.name ?? 'EDITOR',
          roleLabel: user.roles?.map((entry: { role: { name: string } }) => entry.role.name).join('، ') ?? '',
        }))}
        fields={[
          { name: 'name', label: 'الاسم', required: true },
          { name: 'email', label: 'البريد الإلكتروني', type: 'email', required: true },
          { name: 'password', label: 'كلمة المرور', type: 'password' },
          { name: 'roleName', label: 'الدور', type: 'select', required: true, options: [
            { value: 'ADMIN', label: 'Admin' },
            { value: 'SUPER_ADMIN', label: 'Super Admin' },
            { value: 'EDITOR', label: 'Editor' },
            { value: 'AUTHOR', label: 'Author' },
            { value: 'REVIEWER', label: 'Reviewer' },
            { value: 'ADS_MANAGER', label: 'Ads Manager' },
          ] },
          { name: 'isActive', label: 'المستخدم مفعل', type: 'checkbox' },
        ]}
        columns={[
          { label: 'الاسم', key: 'name' },
          { label: 'البريد الإلكتروني', key: 'email' },
          { label: 'الأدوار', key: 'roleLabel' },
          { label: 'الحالة', key: 'isActive' },
          { label: 'تاريخ الإنشاء', key: 'createdAt' },
        ]}
        searchPlaceholder="البحث في المستخدمين..."
        emptyText="لا يوجد مستخدمون"
      />
    </div>
  )
}
