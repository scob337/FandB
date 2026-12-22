// Videos Dashboard Page
import type { Prisma } from '@prisma/client'
import { SearchableTable } from '@/components/dashboard/searchable-table'
import { ContentCreateButton, ContentDeleteButton } from '@/components/dashboard/content-create-button'
import {
  isPublicDashboardPreviewVisitor,
  requireDashboardPermission,
} from '@/lib/dashboard-access'
import { getCachedDashboardVideos } from '@/lib/server/dashboard'
import { getDashboardCategoryOptions } from '@/lib/server/categories'
import prisma from '@/lib/db'

export const dynamic = 'force-dynamic'
export const metadata = {
  title: 'إدارة الفيديو',
}

type VideoRow = Prisma.VideoGetPayload<{ include: { translations: true } }>

export default async function VideosDashboardPage() {
  const publicPreview = await isPublicDashboardPreviewVisitor()
  const user = publicPreview ? null : await requireDashboardPermission('videos.manage')
  const categoryIds =
    user && !user.permissions.includes('*') ? user.categoryIds : null
  let videos: VideoRow[] = []
  const [categories, articles, mediaVideos] = await Promise.all([
    getDashboardCategoryOptions('ar'),
    prisma.article.findMany({
      where: publicPreview
        ? { deletedAt: null, status: 'PUBLISHED' }
        : {
            deletedAt: null,
            ...(categoryIds === null
              ? {}
              : { categories: { some: { categoryId: { in: categoryIds } } } }),
          },
      orderBy: { updatedAt: 'desc' },
      take: 200,
      select: {
        id: true,
        translations: { where: { locale: 'ar' }, select: { title: true } },
      },
    }),
    prisma.media.findMany({
      where: { type: 'VIDEO' },
      orderBy: { createdAt: 'desc' },
      take: 100,
      select: { id: true, filename: true, url: true },
    }),
  ])
  const categoryOptions = categories
    .filter(({ id }) => categoryIds === null || categoryIds.includes(id))
    .map(({ id, name }) => ({ value: id, label: name }))
  const articleOptions = articles.map((article) => ({
    value: article.id,
    label: article.translations[0]?.title || article.id,
  }))
  const mediaVideoOptions = mediaVideos.map((item) => ({
    value: item.url,
    label: item.filename,
  }))
  let databaseError = false
  try {
    videos = await getCachedDashboardVideos(
      publicPreview,
      categoryIds,
      Boolean(user?.permissions.includes('*') || user?.permissions.includes('videos.manage_general')),
    )
  } catch {
    databaseError = true
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="dash-page-title mt-0 mr-0 mb-6 ml-0 text-tone-182b2c text-size-22px-42d92f font-bold tracking-tracking-0-03em-60c858">إدارة الفيديو والوسائط المرئية (Videos)</h1>
        {!publicPreview && <ContentCreateButton kind="video" categoryOptions={categoryOptions} articleOptions={articleOptions} mediaVideoOptions={mediaVideoOptions} allowGeneralVideo={Boolean(user?.permissions.includes('*') || user?.permissions.includes('videos.manage_general'))} />}
      </div>
      {databaseError && <p className="dash-form-error mt-0 mr-0 mb-3 ml-0 rounded-radius-6px py-2 px-scale-10px-933cc7 text-xs" role="alert">تعذر تحميل الفيديوهات من قاعدة البيانات.</p>}

      <SearchableTable
        rows={videos}
        searchFields={[
          (row) => row.translations.find((translation) => translation.locale === 'ar')?.title,
          (row) => row.youtubeId,
        ]}
        headers={[
          'العنوان',
          'معرّف يوتيوب (ID)',
          'المشاهدات',
          'الحالة',
          ...(!publicPreview ? ['الإجراءات'] : []),
        ]}
        placeholder="البحث في الفيديوهات..."
        emptyText="لا توجد مقاطع فيديو مسجلة"
        renderRow={(row) => {
          const ar = row.translations.find((translation) => translation.locale === 'ar')?.title ?? '-'
          return (
            <tr key={String(row.id)}>
              <td className="font-semibold">{ar}</td>
              <td><code>{String(row.youtubeId || '-')}</code></td>
              <td>{String(row.viewCount)}</td>
              <td>
                <span className={`dash-badge  inline-flex items-center py-scale-3px-7a328e px-2 rounded-radius-20px text-10 font-semibold tracking-tracking-0-04em-a3adac${row.isPublished ? 'dash-badge-green' : 'dash-badge-gray'}`}>
                  {row.isPublished ? 'منشور' : 'مسودة'}
                </span>
              </td>
              {!publicPreview && (
                <td className="admin-crud-actions w-23 text-center whitespace-nowrap">
                  <ContentCreateButton
                    kind="video"
                    item={{
                      id: String(row.id),
                      slug: row.slug,
                      youtubeId: row.youtubeId,
                      embedUrl: row.embedUrl,
                      thumbnailUrl: row.thumbnailUrl,
                      duration: row.duration,
                      categoryId: row.categoryId,
                      articleId: row.articleId,
                      isFeatured: row.isFeatured,
                      isPublished: row.isPublished,
                      translations: row.translations.map(({ locale, title, description }) => ({
                        locale,
                        title,
                        description,
                      })),
                    }}
                    categoryOptions={categoryOptions}
                    articleOptions={articleOptions}
                    mediaVideoOptions={mediaVideoOptions}
                    allowGeneralVideo={Boolean(user?.permissions.includes('*') || user?.permissions.includes('videos.manage_general'))}
                  />
                  <ContentDeleteButton kind="video" id={String(row.id)} />
                </td>
              )}
            </tr>
          )
        }}
      />
    </div>
  )
}
