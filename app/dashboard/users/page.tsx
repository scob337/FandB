// Users & Permissions Dashboard Page
import { AdminCrud } from '@/components/dashboard/admin-crud'
import { requireDashboardPermission } from '@/lib/dashboard-access'
import { getCachedDashboardUsers } from '@/lib/server/dashboard'
import { getDashboardCategoryOptions } from '@/lib/server/categories'
import { PERMISSION_OPTIONS } from '@/lib/permissions'

export const dynamic = 'force-dynamic'
export const metadata = {
  title: 'المستخدمون والأدوار',
}

export default async function UsersPage() {
  await requireDashboardPermission('users.manage')
  const [users, categories] = await Promise.all([
    getCachedDashboardUsers(),
    getDashboardCategoryOptions('ar'),
  ])
  const categoryGroups = categories
    .filter((category) => category.parentId === null)
    .map((parent) => ({
      label: parent.name,
      options: categories
        .filter((category) => category.parentId === parent.id)
        .map((category) => ({ value: category.id, label: category.name })),
    }))
    .filter((group) => group.options.length > 0)
  const permissionLabelByKey = new Map<string, string>(
    PERMISSION_OPTIONS.map((permission) => [permission.value, permission.label]),
  )
  const categoryNameById = new Map(categories.map((category) => [category.id, category.name]))
  const permissionGroups = [
    {
      label: 'المقالات والمحتوى',
      options: PERMISSION_OPTIONS.filter((permission) => permission.value.startsWith('articles.') || permission.value === 'page_content.manage'),
    },
    {
      label: 'الأقسام والوسوم',
      options: PERMISSION_OPTIONS.filter((permission) => permission.value.startsWith('categories.') || permission.value.startsWith('tags.') || permission.value.startsWith('authors.') || permission.value === 'navigation.manage'),
    },
    {
      label: 'الفيديو والإعلانات',
      options: PERMISSION_OPTIONS.filter((permission) => permission.value.startsWith('videos.') || permission.value === 'advertisements.manage' || permission.value === 'sidebar.manage'),
    },
    {
      label: 'الوسائط والمجلة والفعاليات',
      options: PERMISSION_OPTIONS.filter((permission) => permission.value.startsWith('media.') || permission.value.startsWith('magazine.') || permission.value.startsWith('pdf_archives.') || permission.value.startsWith('events.')),
    },
    {
      label: 'الإدارة والحسابات',
      options: PERMISSION_OPTIONS.filter((permission) => permission.value.startsWith('users.') || permission.value.startsWith('settings.') || permission.value.startsWith('activity_logs.')),
    },
  ]

  return (
    <div>
      <h1 className="dash-page-title mt-0 mr-0 mb-6 ml-0 text-tone-182b2c text-size-22px-42d92f font-bold tracking-tracking-0-03em-60c858">المستخدمون والأدوار (Users & Roles)</h1>
      <AdminCrud
        title="مستخدم"
        endpoint="/api/v1/dashboard/users"
        items={users.map((user) => {
          const permissions = new Set([
            ...user.userPermissions.map(({ permission }) => permission.key),
            ...user.roles.flatMap(({ role }) =>
              role.rolePermissions.map(({ permission }) => permission.key),
            ),
          ])
          const permissionKeys = [...permissions]
          const categoryIdList = user.categoryAccess.map(({ categoryId }) => categoryId)
          return {
            ...user,
            permissions: permissionKeys,
            categoryIds: categoryIdList,
            permissionsText: permissionKeys.length
              ? permissionKeys.map((key) => permissionLabelByKey.get(key) ?? key).join('، ')
              : 'بدون صلاحيات مباشرة',
            categoriesText: categoryIdList.length
              ? categoryIdList.map((id) => categoryNameById.get(id) ?? id).join('، ')
              : 'كل الأقسام',
          }
        })}
        fields={[
          { name: 'name', label: 'الاسم', required: true },
          { name: 'email', label: 'البريد الإلكتروني', type: 'email', required: true },
          { name: 'password', label: 'كلمة المرور', type: 'password', createRequired: true },
          { name: 'permissions', label: 'الصلاحيات المسموحة', type: 'multi-checkbox', optionGroups: permissionGroups },
          { name: 'categoryIds', label: 'الأقسام المسموحة', type: 'multi-checkbox', optionGroups: categoryGroups },
          { name: 'isActive', label: 'المستخدم مفعل', type: 'checkbox' },
        ]}
        columns={[
          { label: 'الاسم', key: 'name' },
          { label: 'البريد الإلكتروني', key: 'email' },
          { label: 'الصلاحيات', key: 'permissionsText' },
          { label: 'الأقسام المسموحة', key: 'categoriesText' },
          { label: 'الحالة', key: 'isActive' },
          { label: 'تاريخ الإنشاء', key: 'createdAt' },
        ]}
        searchPlaceholder="البحث في المستخدمين..."
        emptyText="لا يوجد مستخدمون"
      />
    </div>
  )
}
