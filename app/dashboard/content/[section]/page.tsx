import { notFound } from 'next/navigation'
import { AdminCrud } from '@/components/dashboard/admin-crud'
import { PublicContentForm } from '@/components/dashboard/public-content-form'
import { VideoAsideSettingsForm } from '@/components/dashboard/video-aside-settings-form'
import {
  isPublicDashboardPreviewVisitor,
  requireDashboardPermission,
} from '@/lib/dashboard-access'
import { getPublicSiteContent, getOpinions, getVideoAsideSettings } from '@/lib/server/site-content'
import { getArticles } from '@/lib/server/articles'
import { HomeHeroPicker } from '@/components/dashboard/home-hero-picker'
import { getPublishedVideos } from '@/lib/server/public-data'
import { getDashboardCategoryOptions } from '@/lib/server/categories'
import { PageEditorShell } from '@/components/dashboard/page-editor-shell'

const editorSections = {
  home: { title: 'أقسام الصفحة الرئيسية', permission: 'page_content.manage' },
  about: { title: 'من نحن', permission: 'page_content.manage' },
  contact: { title: 'تواصل معنا', permission: 'page_content.manage' },
  privacy: { title: 'سياسة الخصوصية', permission: 'page_content.manage' },
  terms: { title: 'الشروط والأحكام', permission: 'page_content.manage' },
  footer: { title: 'محتوى الفوتر وروابطه', permission: 'page_content.manage' },
  header: { title: 'محتوى رأس الموقع', permission: 'page_content.manage' },
  events: { title: 'صفحة الفعاليات', permission: 'page_content.manage' },
  videos: { title: 'صفحة الفيديو', permission: 'page_content.manage' },
  magazine: { title: 'صفحة أرشيف المجلة', permission: 'page_content.manage' },
  sidebar: { title: 'إعدادات شريط الفيديو', permission: 'sidebar.manage' },
} as const

export const dynamic = 'force-dynamic'

export default async function PageContentEditor({
  params,
}: {
  params: Promise<{ section: string }>
}) {
  const { section } = await params
  if (!(section in editorSections)) notFound()
  const key = section as keyof typeof editorSections
  const editor = editorSections[key]
  const user = await requireDashboardPermission(editor.permission)

  if (key === 'sidebar') {
    const [settings, publishedVideos] = await Promise.all([
      getVideoAsideSettings(),
      getPublishedVideos('ar').catch(() => []),
    ])
    const videoOptions = publishedVideos.map((video) => ({
      id: video.id,
      title: video.translations[0]?.title ?? video.slug,
    }))
    return (
      <PageEditorShell
        title={editor.title}
        subtitle="إدارة عنوان الظهور وخيارات شريط الفيديو الجانبي."
      >
        <details data-editor-section data-editor-label="إعدادات الشريط الجانبي" className="public-content-editor-accordion" open>
          <summary>إعدادات الشريط الجانبي</summary>
          <div className="grid grid-cols-1 gap-5 p-5 md:grid-cols-2">
            <VideoAsideSettingsForm initialSettings={settings} videos={videoOptions} />
          </div>
        </details>
      </PageEditorShell>
    )
  }

  const [content, allCategories, opinions, publicPreview, heroArticlesResult] = await Promise.all([
    getPublicSiteContent(),
    key === 'home' ? getDashboardCategoryOptions('ar') : Promise.resolve([]),
    key === 'home' ? getOpinions() : Promise.resolve([]),
    key === 'home' ? isPublicDashboardPreviewVisitor() : Promise.resolve(false),
    key === 'home'
      ? getArticles({ locale: 'ar', pageSize: 100 }).catch(() => ({ items: [] }))
      : Promise.resolve({ items: [] }),
  ])
  const categories =
    user.permissions.includes('*')
      ? allCategories
      : allCategories.filter(({ id }) => user.categoryIds.includes(id))
  return (
    <PageEditorShell
      title={editor.title}
      subtitle="اختر قسمًا قابلاً للطي وحرّر النصوص والصور والروابط بكلتا اللغتين."
    >
      <PublicContentForm
        initialContent={content}
        sectionFilter={key}
        categoryOptions={categories}
        homeHeroSlot={
          key === 'home' ? (
            <details data-editor-section data-editor-label="مقالات الواجهة الرئيسية" className="public-content-editor-accordion order-3" open>
              <summary>مقالات الواجهة الرئيسية (Hero)</summary>
              <div className="grid grid-cols-1 gap-5 p-5">
                <HomeHeroPicker
                  articles={heroArticlesResult.items
                    .map((article) => ({ id: article.id, title: article.translation.title }))
                    .filter((article) => article.title.trim().length > 0)}
                  initialIds={content.heroArticleIds}
                  readOnly={publicPreview}
                />
              </div>
            </details>
          ) : undefined
        }
        homeOpinionsSlot={
          key === 'home' ? (
            <details data-editor-section data-editor-label="محتوى قسم الآراء" className="public-content-editor-accordion order-6" open>
              <summary>محتوى قسم الآراء</summary>
              <div className="grid grid-cols-1 gap-5 p-5">
                <div>
                  <h3 className="dash-page-title mt-0 mr-0 mb-2 ml-0 text-tone-182b2c text-size-18px font-bold">الآراء (Opinions)</h3>
                  <p className="dash-form-hint  text-13 leading-line-1-7-58e6d3 mb-4">
                    الآراء المعروضة في سلايدر قسم الآراء بالصفحة الرئيسية. رتّبها حسب الأولوية وفعّل أو عطّل ظهورها.
                  </p>
                  <AdminCrud
                    title="رأي"
                    endpoint="/api/v1/dashboard/opinions"
                    items={opinions.map((item) => ({
                      ...item,
                      titleAr: item.title.ar,
                      titleEn: item.title.en,
                    }))}
                    readOnly={publicPreview}
                    searchPlaceholder="ابحث في الآراء..."
                    emptyText="لا توجد آراء بعد"
                    fields={[
                      { name: 'titleAr', label: 'عنوان الرأي (عربي)', type: 'textarea', required: true, createRequired: true },
                      { name: 'titleEn', label: 'Opinion title (English)', type: 'textarea' },
                      { name: 'authorName', label: 'اسم الكاتب', type: 'text' },
                      { name: 'authorRole', label: 'صفة الكاتب / الجهة', type: 'text' },
                      { name: 'imageUrl', label: 'صورة الكاتب (اختياري)', type: 'image', hint: 'مقاس مقترح: 400×400 بكسل (صورة مربعة)' },
                      { name: 'sortOrder', label: 'الترتيب', type: 'number' },
                      { name: 'enabled', label: 'ظاهر في السلايدر', type: 'checkbox', defaultChecked: true },
                    ]}
                    columns={[
                      { label: 'الرأي', key: 'titleAr' },
                      { label: 'الكاتب', key: 'authorName' },
                      { label: 'الترتيب', key: 'sortOrder' },
                      { label: 'الحالة', key: 'enabled' },
                    ]}
                  />
                </div>
              </div>
            </details>
          ) : undefined
        }
      />
    </PageEditorShell>
  )
}
