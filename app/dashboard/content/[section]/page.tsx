import { notFound } from 'next/navigation'
import { PublicContentForm } from '@/components/dashboard/public-content-form'
import { VideoAsideSettingsForm } from '@/components/dashboard/video-aside-settings-form'
import { requireDashboardPermission } from '@/lib/dashboard-access'
import { getPublicSiteContent, getVideoAsideSettings } from '@/lib/server/site-content'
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

  const [content, allCategories, videoSettings, publishedVideos] = await Promise.all([
    getPublicSiteContent(),
    key === 'home' ? getDashboardCategoryOptions('ar') : Promise.resolve([]),
    key === 'home' ? getVideoAsideSettings() : Promise.resolve(null),
    key === 'home' ? getPublishedVideos('ar').catch(() => []) : Promise.resolve([]),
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
      />
      {key === 'home' && videoSettings && (
        <details data-editor-section data-editor-label="محتوى قسم مرئيات مال وأعمال" className="public-content-editor-accordion" open>
          <summary>محتوى قسم مرئيات مال وأعمال</summary>
          <div className="grid grid-cols-1 gap-5 p-5">
            <VideoAsideSettingsForm
              initialSettings={videoSettings}
              videos={publishedVideos.map((video) => ({
                id: video.id,
                title: video.translations[0]?.title ?? video.slug,
              }))}
            />
          </div>
        </details>
      )}
    </PageEditorShell>
  )
}
