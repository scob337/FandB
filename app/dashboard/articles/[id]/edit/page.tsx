// Edit article page
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import prisma from '@/lib/db'
import { ArticleEditorPage } from '@/features/dashboard/articles/article-editor-page'
import { requireAnyDashboardPermission } from '@/lib/dashboard-access'
import { getDashboardCategoryOptions } from '@/lib/server/categories'
import { getCachedDashboardAuthors } from '@/lib/server/dashboard'

type Props = { params: Promise<{ id: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const user = await requireAnyDashboardPermission(['articles.edit', 'articles.review'])
  const { id } = await params
  const articleScope =
    user.permissions.includes('*')
      ? {}
      : { categories: { some: { categoryId: { in: user.categoryIds } } } }
  const article = await prisma.article.findUnique({
    where: { id, deletedAt: null, ...articleScope },
    include: { translations: { where: { locale: 'ar' } } },
  }).catch(() => null)
  if (!article) return {}
  return { title: `تعديل: ${article.translations[0]?.title ?? 'المقال'}` }
}

export default async function EditArticlePage({ params }: Props) {
  const user = await requireAnyDashboardPermission(['articles.edit', 'articles.review'])
  const { id } = await params
  const articleScope =
    user.permissions.includes('*')
      ? {}
      : { categories: { some: { categoryId: { in: user.categoryIds } } } }
  const [articleResult, categoriesResult, authorsResult] = await Promise.allSettled([
    prisma.article.findUnique({
      where: { id, deletedAt: null, ...articleScope },
      include: {
        translations: true,
        categories: { include: { category: true } },
        tags: { include: { tag: true } },
      },
    }),
    getDashboardCategoryOptions('ar'),
    getCachedDashboardAuthors(false),
  ])
  if (articleResult.status === 'rejected') throw articleResult.reason
  if (categoriesResult.status === 'rejected') throw categoriesResult.reason
  if (authorsResult.status === 'rejected') throw authorsResult.reason
  const article = articleResult.value
  const categories = user.permissions.includes('*')
    ? categoriesResult.value
    : categoriesResult.value.filter(({ id }) => user.categoryIds.includes(id))
  const authors = authorsResult.value

  if (!article) notFound()

  return (
    <ArticleEditorPage
      mode="edit"
      article={{
        ...article,
        scheduledAt: article.scheduledAt ? article.scheduledAt.toISOString() : null,
        categoryIds: article.categories.map(({ categoryId }) => categoryId),
      }}
      categories={categories}
      authors={authors.map((author) => ({
        id: author.id,
        name: author.translations.find((translation) => translation.locale === 'ar')?.name ?? author.slug,
      }))}
      userPermissions={user.permissions}
    />
  )
}
