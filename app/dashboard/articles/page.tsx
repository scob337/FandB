// Dashboard articles list
import type { Metadata } from 'next'
import Link from 'next/link'
import { Pencil } from 'lucide-react'
import { SearchableTable } from '@/components/dashboard/searchable-table'
import {
  isPublicDashboardPreviewVisitor,
  requireAnyDashboardPermission,
} from '@/lib/dashboard-access'
import { ArticleDeleteButton } from '@/components/dashboard/article-delete-button'
import { getCachedDashboardArticles } from '@/lib/server/dashboard'

export const dynamic = 'force-dynamic'
export const metadata: Metadata = { title: 'المقالات' }

const statusColors: Record<string, string> = {
  DRAFT: '#7c8580',
  PENDING_REVIEW: '#b08a51',
  APPROVED: '#49665f',
  PUBLISHED: '#2d6a4f',
  REJECTED: '#a53c31',
  SCHEDULED: '#394b61',
  ARCHIVED: '#999',
}

const statusLabels: Record<string, string> = {
  DRAFT: 'مسودة',
  PENDING_REVIEW: 'بانتظار المراجعة',
  APPROVED: 'موافق عليه',
  PUBLISHED: 'منشور',
  REJECTED: 'مرفوض',
  SCHEDULED: 'مجدول',
  ARCHIVED: 'مؤرشف',
}

export default async function ArticlesListPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>
}) {
  const { page: pageStr } = await searchParams
  const page = Number(pageStr ?? 1)
  const publicPreview = await isPublicDashboardPreviewVisitor()
  const user = publicPreview
    ? null
    : await requireAnyDashboardPermission([
        'articles.read',
        'articles.create',
        'articles.edit',
        'articles.review',
      ])
  const canCreate = Boolean(
    user?.permissions.includes('*') || user?.permissions.includes('articles.create'),
  )
  const canEdit = Boolean(
    user?.permissions.includes('*') ||
      user?.permissions.includes('articles.edit') ||
      user?.permissions.includes('articles.review'),
  )
  const canDelete = Boolean(
    user?.permissions.includes('*') || user?.permissions.includes('articles.delete'),
  )
  const categoryIds =
    user && !user.permissions.includes('*') ? user.categoryIds : null
  const { items, total } = await getCachedDashboardArticles(
    page,
    20,
    publicPreview,
    categoryIds,
  )

  return (
    <div className="dashboard-page">
      <div className="dashboard-page-header flex items-center justify-between gap-4 mb-6 max-768:items-start">
        <h1 className="dashboard-page-title text-tone-182b2c text-size-22px-42d92f font-bold tracking-tracking-0-03em-60c858 mt-0 mr-0 mb-0 ml-0">المقالات</h1>
        {!publicPreview && canCreate && (
          <Link href="/dashboard/articles/new" className="btn-primary items-center gap-scale-6px-d6eb23 py-scale-9px-22be94 px-scale-18px-6d27d5 text-13 font-semibold cursor-pointer transition-[background_0.15s] no-underline disabled:opacity-[0.65] disabled:cursor-wait">
            + مقال جديد
          </Link>
        )}
      </div>

      <SearchableTable
        rows={items as unknown as Record<string, unknown>[]}
        searchFields={publicPreview
          ? [(row) => ((row.translations as Array<{ title?: string }> | undefined)?.[0]?.title)]
          : [
              (row) => ((row.translations as Array<{ title?: string }> | undefined)?.[0]?.title),
              (row) => row.status,
              (row) => (row.author as { translations?: Array<{ name?: string }> } | undefined)?.translations?.[0]?.name,
              (row) => (row.user as { name?: string } | undefined)?.name,
            ]}
        headers={publicPreview ? ['العنوان', 'آخر تحديث'] : ['العنوان', 'الحالة', 'الكاتب', 'أدخله', 'آخر تحديث', 'الإجراءات']}
        tableClassName="data-table"
        placeholder="البحث في المقالات..."
        emptyText="لا توجد مقالات"
        renderRow={(row) => {
          const status = String(row.status)
          const title = ((row.translations as Array<{ title?: string }> | undefined)?.[0]?.title) ?? 'بدون عنوان'
          const authorName =
            (row.author as { translations?: Array<{ name?: string }> } | undefined)?.translations?.[0]?.name ?? ''
          const enteredBy = (row.user as { name?: string } | undefined)?.name ?? ''
          return (
            <tr key={String(row.id)}>
              <td>
                {publicPreview || !canEdit ? title : (
                  <Link href={`/dashboard/articles/${String(row.id)}/edit`} className="data-table-link">
                    {title}
                  </Link>
                )}
              </td>
              {!publicPreview && (canEdit || canDelete) && (
                <>
                  <td>
                    <span className="status-badge inline-flex py-scale-3px-7a328e px-2 rounded-radius-20px text-white text-10 font-bold" style={{ background: statusColors[status] ?? '#ccc' }}>{statusLabels[status] ?? status}</span>
                  </td>
                  <td>{authorName || '—'}</td>
                  <td>{enteredBy || '—'}</td>
                </>
              )}
              <td>{new Date(row.updatedAt as string).toLocaleDateString('en-US')}</td>
              {!publicPreview && (
                <td>
                  <div className="admin-crud-actions w-23 text-center whitespace-nowrap">
                    {canEdit && <Link
                      href={`/dashboard/articles/${String(row.id)}/edit`}
                      className="admin-crud-icon-button w-8 h-8 mx-scale-2px-a0179b cursor-pointer hover:border-tone-a53c31"
                      aria-label="تعديل المقال"
                      title="تعديل المقال"
                    >
                      <Pencil size={15} aria-hidden="true" />
                    </Link>}
                    {canDelete && <ArticleDeleteButton id={String(row.id)} />}
                  </div>
                </td>
              )}
            </tr>
          )
        }}
      />

      <div className="table-pagination flex items-center gap-4 mt-4 text-tone-69716d text-xs">
        <span>الإجمالي: {total}</span>
        {page > 1 && <Link href={`/dashboard/articles?page=${page - 1}`}>← السابق</Link>}
        {page * 20 < total && <Link href={`/dashboard/articles?page=${page + 1}`}>التالي →</Link>}
      </div>
    </div>
  )
}
