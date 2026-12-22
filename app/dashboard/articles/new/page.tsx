// New article page
import type { Metadata } from 'next'
import { ArticleEditorPage } from '@/features/dashboard/articles/article-editor-page'
import { requireDashboardPermission } from '@/lib/dashboard-access'
import { getDashboardCategoryOptions } from '@/lib/server/categories'
import { getCachedDashboardAuthors } from '@/lib/server/dashboard'

export const metadata: Metadata = { title: 'مقال جديد' }

export default async function NewArticlePage() {
  const [userResult, categoriesResult, authorsResult] = await Promise.allSettled([
    requireDashboardPermission('articles.create'),
    getDashboardCategoryOptions('ar'),
    getCachedDashboardAuthors(false),
  ])
  if (userResult.status === 'rejected') throw userResult.reason
  if (categoriesResult.status === 'rejected') throw categoriesResult.reason
  if (authorsResult.status === 'rejected') throw authorsResult.reason
  const user = userResult.value
  const categories = user.permissions.includes('*')
    ? categoriesResult.value
    : categoriesResult.value.filter(({ id }) => user.categoryIds.includes(id))
  const authors = authorsResult.value
  return (
    <ArticleEditorPage
      mode="create"
      categories={categories}
      authors={authors.map((author) => ({
        id: author.id,
        name: author.translations.find((translation) => translation.locale === 'ar')?.name ?? author.slug,
      }))}
      userPermissions={user.permissions}
    />
  )
}
