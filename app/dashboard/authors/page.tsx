import Link from 'next/link'
import { Pencil, Plus } from 'lucide-react'
import { AuthorDeleteButton } from '@/features/dashboard/authors/author-delete-button'
import {
  isPublicDashboardPreviewVisitor,
  requireDashboardPermission,
} from '@/lib/dashboard-access'
import { getCachedDashboardAuthors } from '@/lib/server/dashboard'

export const dynamic = 'force-dynamic'
export const metadata = {
  title: 'إدارة الكُتّاب',
}

export default async function AuthorsPage() {
  const publicPreview = await isPublicDashboardPreviewVisitor()
  if (!publicPreview) await requireDashboardPermission('authors.manage')
  const authors = await getCachedDashboardAuthors(publicPreview)

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="dash-page-title mt-0 mb-2 text-tone-182b2c text-size-22px-42d92f font-bold">الكُتّاب</h1>
          <p className="m-0 max-w-3xl text-sm leading-7 text-tone-56615f">
            اسم الكاتب هنا هو الاسم الذي يُطبع على المقال، مثل اسم أحمد حسن فتيحي على مقال «شركات عائلية مساهمة». حسابات لوحة التحكم تبقى لفريق الإعداد، ولا تظهر ككاتب إلا إذا رُبطت عمداً.
          </p>
        </div>
        {!publicPreview && (
          <Link href="/dashboard/authors/new" className="btn-primary inline-flex items-center gap-2 py-scale-9px-22be94 px-scale-18px-6d27d5 text-13 font-semibold no-underline">
            <Plus size={16} />
            إضافة كاتب
          </Link>
        )}
      </div>

      <div className="dash-table-wrap bg-white border border-tone-e2e0d8 rounded-radius-8px overflow-hidden max-768:overflow-x-auto">
        <table className="dash-table w-full border-collapse text-13 max-768:min-w-170">
          <thead>
            <tr>
              <th>الاسم</th>
              <th>المسمى</th>
              <th>المقالات</th>
              <th>النوع</th>
              <th>الصفحة العامة</th>
              {!publicPreview && <th className="w-23 text-center">الإجراءات</th>}
            </tr>
          </thead>
          <tbody>
            {authors.map((author) => {
              const arabic = author.translations.find((translation) => translation.locale === 'ar')
              const name = arabic?.name ?? author.slug
              const articleCount = '_count' in author && author._count ? author._count.articles : null
              return (
                <tr key={author.id}>
                  <td>{name}</td>
                  <td>{arabic?.title || '—'}</td>
                  <td>{articleCount ?? '—'}</td>
                  <td>{author.userId ? 'حساب لوحة التحكم' : 'اسم نشر'}</td>
                  <td>
                    <Link href={`/ar/author/${author.slug}`} target="_blank" className="text-brand">
                      /author/{author.slug}
                    </Link>
                  </td>
                  {!publicPreview && (
                    <td className="text-center whitespace-nowrap">
                      <Link href={`/dashboard/authors/${author.id}/edit`} className="admin-crud-icon-button inline-flex w-8 h-8 items-center justify-center" aria-label={`تعديل ${name}`}>
                        <Pencil size={15} />
                      </Link>
                      <AuthorDeleteButton id={author.id} name={name} />
                    </td>
                  )}
                </tr>
              )
            })}
            {authors.length === 0 && (
              <tr>
                <td colSpan={publicPreview ? 5 : 6} className="data-table-empty text-center text-tone-69716d p-8">
                  لا يوجد كتّاب مضافون حالياً
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
