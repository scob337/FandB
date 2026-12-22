import Link from 'next/link'
import { requireDashboardPermission } from '@/lib/dashboard-access'
import { DashboardPageHeader } from '@/components/dashboard/form-layout'

export const dynamic = 'force-dynamic'
export const metadata = { title: 'المحتوى' }

const pageEditors = [
  { href: 'home', title: 'الصفحة الرئيسية' },
  { href: 'articles', title: 'المقالات' },
  { href: 'categories', title: 'الأقسام' },
  { href: 'videos', title: 'الفيديوهات' },
  { href: 'pdf-archives', title: 'أرشيف PDF والمجلة' },
  { href: 'ads', title: 'الإعلانات والرعايات' },
  { href: 'about', title: 'من نحن' },
  { href: 'contact', title: 'تواصل معنا' },
  { href: 'privacy', title: 'سياسة الخصوصية' },
  { href: 'terms', title: 'الشروط والأحكام' },
  { href: 'footer', title: 'محتوى الفوتر وروابطه' },
  { href: 'header', title: 'محتوى رأس الموقع' },
  { href: 'events', title: 'صفحة الفعاليات' },
]

export default async function ContentHomePage() {
  const user = await requireDashboardPermission('page_content.manage')

  return (
    <section className="dashboard-page-container mx-auto max-w-7xl space-y-6">
      <DashboardPageHeader
        title="المحتوى"
        subtitle="اختر صفحة مستقلة لتحرير أقسامها العربية والإنجليزية."
      />
      <div className="grid grid-cols-2 gap-5 max-768:grid-cols-1">
        {pageEditors.map((page) => (
          <Link className="dash-card block border border-ui-border bg-white p-5 no-underline" href={`/dashboard/content/${page.href}`} key={page.href}>
            <h2 className="m-0 text-16 font-bold">{page.title}</h2>
            <p className="mb-0 mt-2 text-13 text-ui-muted">تحرير النصوص والصور باللغتين.</p>
          </Link>
        ))}
        {(user.permissions.includes('*') || user.permissions.includes('sidebar.manage')) && (
        <Link className="dash-card block border border-ui-border bg-white p-5 no-underline" href="/dashboard/content/sidebar">
          <h2 className="m-0 text-16 font-bold">إعدادات شريط الفيديو</h2>
          <p className="mb-0 mt-2 text-13 text-ui-muted">العنوان، الظهور حسب الصفحة، وعدد المقاطع.</p>
        </Link>
        )}
      </div>
    </section>
  )
}
