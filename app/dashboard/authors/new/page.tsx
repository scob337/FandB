import type { Metadata } from 'next'
import { AuthorForm } from '@/features/dashboard/authors/author-form'
import { requireDashboardUser } from '@/lib/dashboard-access'

export const metadata: Metadata = { title: 'إضافة كاتب' }

export default async function NewAuthorPage() {
  await requireDashboardUser()

  return (
    <div>
      <h1 className="dash-page-title mt-0 mb-6 text-tone-182b2c text-size-22px-42d92f font-bold">إضافة كاتب</h1>
      <AuthorForm />
    </div>
  )
}
