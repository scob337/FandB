'use client'
// Article Editor Page — full TipTap integration
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Save, X } from 'lucide-react'
import { ArticleEditor } from '@/features/dashboard/articles/article-editor'
import { ImagePicker } from '@/components/dashboard/image-picker'
import {
  ARTICLE_DRAFT_STORAGE_KEY,
  getArticleDraftPath,
  parseArticleDraft,
  type ArticleDraftLocaleData,
} from '@/lib/article-drafts'

type Locale = 'ar' | 'en'
type CategoryOption = {
  id: string
  name: string
  parentId: string | null
  parentName: string | null
}

type AuthorOption = {
  id: string
  name: string
}

type ArticleEditorPageProps = {
  mode: 'create' | 'edit'
  categories: CategoryOption[]
  authors: AuthorOption[]
  userPermissions: string[]
  article?: {
    id: string
    status: string
    featuredImage: string | null
    isFeatured: boolean
    isBreaking: boolean
    authorId: string | null
    scheduledAt: string | null
    categoryIds: string[]
    translations: Array<{
      locale: string
      title: string
      slug: string
      excerpt: string | null
      content: unknown
      seoTitle: string | null
      seoDesc: string | null
    }>
  }
}

const emptyLocaleData = (): ArticleDraftLocaleData => ({
  title: '',
  slug: '',
  excerpt: '',
  content: { type: 'doc', content: [{ type: 'paragraph' }] },
  seoTitle: '',
  seoDesc: '',
})

function createSlug(title: string): string {
  const arabicLetters: Record<string, string> = {
    ا: 'a', ب: 'b', ت: 't', ث: 'th', ج: 'j', ح: 'h', خ: 'kh',
    د: 'd', ذ: 'dh', ر: 'r', ز: 'z', س: 's', ش: 'sh', ص: 's',
    ض: 'd', ط: 't', ظ: 'z', ع: 'a', غ: 'gh', ف: 'f', ق: 'q',
    ك: 'k', ل: 'l', م: 'm', ن: 'n', ه: 'h', و: 'w', ي: 'y',
    ء: '', ة: 'h', ى: 'a', ئ: 'y', ؤ: 'w',
  }

  return Array.from(title.normalize('NFKD'))
    .map((char) => arabicLetters[char] ?? char)
    .join('')
    .toLowerCase()
    .replace(/[\u064B-\u065F]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

function toDateTimeLocalValue(value: string | null | undefined): string {
  if (!value) return ''
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  return new Date(date.getTime() - date.getTimezoneOffset() * 60_000).toISOString().slice(0, 16)
}

function fromDateTimeLocalValue(value: string): string | null {
  if (!value) return null
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? null : date.toISOString()
}

export function ArticleEditorPage({
  mode,
  article,
  categories,
  authors,
  userPermissions,
}: ArticleEditorPageProps) {
  const router = useRouter()
  const canEdit = mode === 'create' ||
    userPermissions.includes('*') ||
    userPermissions.includes('articles.edit')
  const canPublish =
    userPermissions.includes('*') || userPermissions.includes('articles.publish')
  const canReview =
    userPermissions.includes('*') || userPermissions.includes('articles.review')
  const [activeLocale, setActiveLocale] = useState<Locale>('ar')
  const [status, setStatus] = useState<string>(article?.status ?? 'DRAFT')
  const [scheduledAt, setScheduledAt] = useState<string>(() => toDateTimeLocalValue(article?.scheduledAt))
  const [isFeatured, setIsFeatured] = useState(article?.isFeatured ?? false)
  const [isBreaking, setIsBreaking] = useState(article?.isBreaking ?? false)
  const [featuredImage, setFeaturedImage] = useState(article?.featuredImage ?? '')
  const [selectedCategoryIds, setSelectedCategoryIds] = useState<string[]>(
    () => article?.categoryIds ?? [],
  )
  const [authorId, setAuthorId] = useState(article?.authorId ?? '')
  const [draftRestored, setDraftRestored] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const initLocale = (loc: Locale): ArticleDraftLocaleData => {
    const t = article?.translations.find((tr) => tr.locale === loc)
    if (t) {
      return {
        title: t.title,
        slug: t.slug,
        excerpt: t.excerpt ?? '',
        content: t.content as unknown,
        seoTitle: t.seoTitle ?? '',
        seoDesc: t.seoDesc ?? '',
      }
    }
    return emptyLocaleData()
  }

  const [arData, setArData] = useState<ArticleDraftLocaleData>(() => initLocale('ar'))
  const [enData, setEnData] = useState<ArticleDraftLocaleData>(() => initLocale('en'))

  const currentData = activeLocale === 'ar' ? arData : enData
  const setCurrentData = activeLocale === 'ar' ? setArData : setEnData

  useEffect(() => {
    let storedDraft: string | null = null
    try {
      storedDraft = window.localStorage.getItem(ARTICLE_DRAFT_STORAGE_KEY)
    } catch (storageError) {
      console.error('Unable to access the saved article draft', storageError)
    }

    const timeoutId = window.setTimeout(() => {
      if (storedDraft) {
        const draft = parseArticleDraft(storedDraft)
        if (!draft) {
          try {
            window.localStorage.removeItem(ARTICLE_DRAFT_STORAGE_KEY)
          } catch (storageError) {
            console.error('Unable to remove the invalid article draft', storageError)
          }
        } else {
          const matchesEditor =
            draft.mode === mode && (mode === 'create' || draft.articleId === article?.id)
          if (!matchesEditor) {
            window.location.replace(getArticleDraftPath(draft))
            return
          }

          setActiveLocale(draft.activeLocale)
          setIsFeatured(draft.isFeatured)
          setIsBreaking(draft.isBreaking)
          setFeaturedImage(draft.featuredImage)
          setSelectedCategoryIds(draft.selectedCategoryIds)
          if (typeof draft.authorId === 'string') setAuthorId(draft.authorId)
          if (typeof draft.status === 'string') setStatus(draft.status)
          if (typeof draft.scheduledAt === 'string') setScheduledAt(draft.scheduledAt)
          setArData(draft.arData)
          setEnData(draft.enData)
        }
      }

      setDraftRestored(true)
    }, 0)

    return () => window.clearTimeout(timeoutId)
  }, [article?.id, mode])

  useEffect(() => {
    if (!draftRestored || !canEdit) return

    try {
      window.localStorage.setItem(
        ARTICLE_DRAFT_STORAGE_KEY,
        JSON.stringify({
          version: 1,
          mode,
          articleId: mode === 'edit' ? article?.id ?? null : null,
          updatedAt: Date.now(),
          activeLocale,
          isFeatured,
          isBreaking,
          featuredImage,
          selectedCategoryIds,
          authorId,
          status,
          scheduledAt,
          arData,
          enData,
        }),
      )
    } catch (storageError) {
      console.error('Unable to save the article draft locally', storageError)
    }
  }, [
    activeLocale,
    arData,
    article?.id,
    canEdit,
    draftRestored,
    enData,
    authorId,
    status,
    scheduledAt,
    featuredImage,
    isBreaking,
    isFeatured,
    mode,
    selectedCategoryIds,
  ])

  const clearLocalDraft = (): boolean => {
    try {
      window.localStorage.removeItem(ARTICLE_DRAFT_STORAGE_KEY)
      return true
    } catch (storageError) {
      console.error('Unable to clear the saved article draft', storageError)
      setError('تعذر حذف المسودة المحفوظة محلياً.')
      return false
    }
  }

  const handleCancel = () => {
    if (clearLocalDraft()) router.push('/dashboard/articles')
  }

  const handleField = (field: keyof ArticleDraftLocaleData, value: unknown) => {
    setCurrentData((prev) => ({ ...prev, [field]: value }))
    if (field === 'title' && !article) {
      const slug = createSlug(String(value))
      setCurrentData((prev) => ({ ...prev, slug }))
    }
  }

  const handleSave = async (action?: 'publish' | 'approve' | 'reject') => {
    setSaving(true)
    setError('')
    setSuccess('')

    const translations = [
      { locale: 'ar' as const, ...arData },
      { locale: 'en' as const, ...enData },
    ].filter((translation) => translation.title.trim() && translation.slug.trim())

    if (mode === 'create' && translations.length === 0) {
      setError('Add a title and slug in at least one language.')
      setSaving(false)
      return
    }

    const isReviewAction = action === 'approve' || action === 'reject'
    const effectiveStatus = !canPublish
      ? 'PENDING_REVIEW'
      : action === 'publish'
        ? 'PUBLISHED'
        : status
    const needsAuthor = effectiveStatus === 'PUBLISHED' || effectiveStatus === 'SCHEDULED'

    if (!isReviewAction && needsAuthor && !authorId) {
      setError('اختر اسم الكاتب الذي سيظهر على المقال قبل النشر.')
      setSaving(false)
      return
    }

    if (!isReviewAction && canPublish && effectiveStatus === 'SCHEDULED' && !scheduledAt) {
      setError('حدد تاريخ ووقت النشر المجدول.')
      setSaving(false)
      return
    }

    const payload = isReviewAction
      ? { status: action === 'approve' ? 'APPROVED' : 'REJECTED' }
      : {
          status: effectiveStatus,
          ...(canPublish && {
            scheduledAt: effectiveStatus === 'SCHEDULED' ? fromDateTimeLocalValue(scheduledAt) : null,
          }),
          isFeatured,
          isBreaking,
          featuredImage: featuredImage || null,
          categoryIds: selectedCategoryIds,
          authorId: authorId || null,
          translations,
        }

    try {
      const url = mode === 'edit' ? `/api/v1/dashboard/articles/${article!.id}` : '/api/v1/dashboard/articles'
      const res = await fetch(url, {
        method: mode === 'edit' ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      const json = await res.json()
      if (!res.ok) {
        setError(json?.error?.message ?? 'تعذر الحفظ')
      } else {
        if (canEdit && !clearLocalDraft()) return
        setSuccess(
          action === 'publish'
            ? 'تم النشر!'
            : action === 'approve'
              ? 'تم اعتماد المقال.'
              : action === 'reject'
                ? 'تم رفض المقال.'
                : canPublish
                  ? 'تم الحفظ!'
                  : 'تم الإرسال للمراجعة.',
        )
        router.push('/dashboard/articles')
      }
    } catch {
      setError('تعذر الاتصال بالخدمة. حاول مرة أخرى.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="article-editor-page w-full max-w-330 mx-auto grid grid-cols-[minmax(0,_1fr)_260px] gap-4 max-1100:grid-cols-1">
      <div className="editor-topbar col-span-full min-h-16 flex items-center justify-between gap-scale-14px-d65225 py-scale-10px-933cc7 px-3 border border-tone-e2e0d8 rounded-radius-10px bg-white max-768:items-start">
        <div className="editor-topbar-left">
          <h1 className="editor-title m-0 text-tone-182b2c text-lg">{mode === 'create' ? 'مقال جديد' : 'تعديل المقال'}</h1>
        </div>
        <div className="editor-topbar-right flex items-center justify-end gap-2 flex-wrap max-768:[max-width:65%]">
          {error && <span className="editor-error text-caption py-scale-6px-d6eb23 px-2 rounded-radius-6px text-tone-81201a bg-tone-fde8e6">{error}</span>}
          {success && <span className="editor-success text-caption py-scale-6px-d6eb23 px-2 rounded-radius-6px text-tone-1a6632 bg-tone-d1f5d8">{success}</span>}
          {canEdit && (
            <>
              <button
                type="button"
                onClick={handleCancel}
                disabled={saving}
                className="btn-secondary inline-flex items-center gap-scale-6px-d6eb23 py-2 px-4 bg-transparent text-tone-182b2c text-13 border border-tone-d9d7d0 rounded-radius-6px cursor-pointer transition-[background_0.15s] no-underline hover:bg-tone-f0ede6"
              >
                <X size={15} />
                إلغاء
              </button>
              <button onClick={() => handleSave()} disabled={saving} className="btn-secondary inline-flex items-center gap-scale-6px-d6eb23 py-2 px-4 bg-transparent text-tone-182b2c text-13 border border-tone-d9d7d0 rounded-radius-6px cursor-pointer transition-[background_0.15s] no-underline hover:bg-tone-f0ede6">
                <Save size={15} />
                {saving
                  ? 'جارٍ الحفظ…'
                  : canPublish
                    ? mode === 'create' ? 'حفظ كمسودة' : 'حفظ التغييرات'
                    : mode === 'create'
                      ? 'إضافة المقال'
                      : 'إرسال للمراجعة'}
              </button>
              {canPublish && (
                <button onClick={() => handleSave('publish')} disabled={saving} className="btn-primary items-center gap-scale-6px-d6eb23 py-scale-9px-22be94 px-scale-18px-6d27d5 text-13 font-semibold cursor-pointer transition-[background_0.15s] no-underline disabled:opacity-[0.65] disabled:cursor-wait">
                  نشر
                </button>
              )}
            </>
          )}
          {!canEdit && mode === 'edit' && canReview && (
            <>
              <button onClick={() => handleSave('reject')} disabled={saving} className="btn-secondary inline-flex items-center gap-scale-6px-d6eb23 py-2 px-4 bg-transparent text-tone-182b2c text-13 border border-tone-d9d7d0 rounded-radius-6px cursor-pointer transition-[background_0.15s] no-underline hover:bg-tone-f0ede6">
                رفض
              </button>
              <button onClick={() => handleSave('approve')} disabled={saving} className="btn-primary items-center gap-scale-6px-d6eb23 py-scale-9px-22be94 px-scale-18px-6d27d5 text-13 font-semibold cursor-pointer transition-[background_0.15s] no-underline disabled:opacity-[0.65] disabled:cursor-wait">
                اعتماد
              </button>
            </>
          )}
        </div>
      </div>

      {/* Locale tabs */}
      <div className="editor-locale-tabs col-span-full h-scale-46px-1d2a8e flex items-end gap-1 border-b border-tone-ddd9cf">
        {(['ar', 'en'] as Locale[]).map((loc) => (
          <button
            key={loc}
            onClick={() => setActiveLocale(loc)}
            className={`locale-tab  h-scale-38px-0d8931 border-0 rounded-radius-7px-7px-0-0 bg-transparent text-tone-69716d py-0 px-scale-14px-d65225 text-xs font-bold cursor-pointer${activeLocale === loc ? 'locale-tab-active' : ''}`}
          >
            {loc === 'ar' ? '🇸🇦 عربي' : '🇬🇧 English'}
          </button>
        ))}
      </div>

      <div className="editor-body min-w-0 grid gap-3 p-scale-18px-6d27d5 border border-tone-e2e0d8 rounded-radius-10px bg-white max-768:p-3" dir={activeLocale === 'ar' ? 'rtl' : 'ltr'}>
        {/* Title */}
        <input
          type="text"
          value={currentData.title}
          onChange={(e) => handleField('title', e.target.value)}
          placeholder={activeLocale === 'ar' ? 'عنوان المقال…' : 'Article title…'}
          className="editor-title-input border border-tone-d9d7d0 rounded-radius-7px bg-white text-tone-192324 outline-none focus:border-tone-a53c31 focus:shadow-elevation-0-0-0-3px-rgba-165-60-49-c4891c min-h-scale-58px-fd04a3 w-full py-3 px-scale-14px-d65225 text-size-clamp-20px-2vw-28px-4da122 font-bold tracking-tracking-0-02em-235f37 box-border"
          disabled={!canEdit}
        />

        {/* Slug */}
        <div className="editor-slug-row min-h-scale-38px-0d8931 flex items-center gap-2 text-tone-7c8580 text-caption">
          <span className="slug-label">Slug:</span>
          <input
            type="text"
            value={currentData.slug}
            onChange={(e) => handleField('slug', e.target.value)}
            className="slug-input border border-tone-d9d7d0 rounded-radius-7px bg-white text-tone-192324 outline-none focus:border-tone-a53c31 focus:shadow-elevation-0-0-0-3px-rgba-165-60-49-c4891c min-w-0 h-9 py-0 px-scale-10px-933cc7 text-xs"
            dir="ltr"
            disabled={!canEdit}
          />
        </div>

        {/* Excerpt */}
        <textarea
          value={currentData.excerpt}
          onChange={(e) => handleField('excerpt', e.target.value)}
          placeholder={activeLocale === 'ar' ? 'مقتطف قصير…' : 'Short excerpt…'}
          className="editor-excerpt border border-tone-d9d7d0 rounded-radius-7px bg-white text-tone-192324 outline-none focus:border-tone-a53c31 focus:shadow-elevation-0-0-0-3px-rgba-165-60-49-c4891c w-full py-scale-10px-933cc7 px-3 resize-y text-13 leading-line-1-7-58e6d3 box-border"
          rows={3}
          disabled={!canEdit}
        />

        {/* TipTap editor */}
        {draftRestored ? (
          <ArticleEditor
            key={`${activeLocale}:${draftRestored ? 'restored' : 'loading'}`}
            content={currentData.content}
            locale={activeLocale}
            onChange={(content) => handleField('content', content)}
            editable={canEdit}
          />
        ) : (
          <div className="editor-content-wrapper min-h-100" aria-live="polite">
            جارٍ استعادة المسودة…
          </div>
        )}

        {/* SEO section */}
        <details className="seo-section border border-tone-e2e0d8 rounded-radius-8px bg-tone-faf9f6 overflow-hidden">
          <summary className="seo-toggle h-11 py-0 px-3 flex items-center text-tone-182b2c text-xs font-bold cursor-pointer">إعدادات SEO</summary>
          <div className="seo-fields grid gap-2 pt-scale-10px-933cc7 pr-3 pb-3 pl-3">
            <input
              type="text"
              value={currentData.seoTitle}
              onChange={(e) => handleField('seoTitle', e.target.value)}
              placeholder="عنوان SEO"
              className="form-input border border-tone-d9d7d0 rounded-radius-7px bg-white text-tone-192324 outline-none focus:border-tone-a53c31 focus:shadow-elevation-0-0-0-3px-rgba-165-60-49-c4891c w-full min-h-scale-38px-0d8931 py-2 px-scale-10px-933cc7 box-border text-xs resize-y"
              disabled={!canEdit}
            />
            <textarea
              value={currentData.seoDesc}
              onChange={(e) => handleField('seoDesc', e.target.value)}
              placeholder="وصف SEO"
              className="form-input border border-tone-d9d7d0 rounded-radius-7px bg-white text-tone-192324 outline-none focus:border-tone-a53c31 focus:shadow-elevation-0-0-0-3px-rgba-165-60-49-c4891c w-full min-h-scale-38px-0d8931 py-2 px-scale-10px-933cc7 box-border text-xs resize-y"
              rows={2}
              disabled={!canEdit}
            />
          </div>
        </details>
      </div>

      {/* Sidebar */}
      <div className="editor-sidebar min-w-0 max-768:[grid-row:3]">
        <div className="sidebar-panel border border-tone-e2e0d8 rounded-radius-10px bg-white p-4">
          <h3>الإعدادات</h3>
          {canEdit && (
            <ImagePicker
              label="الصورة الرئيسية"
              value={featuredImage}
              onChange={setFeaturedImage}
            />
          )}
          <label className="checkbox-label min-h-scale-38px-0d8931 flex items-center gap-2 text-tone-56615f text-xs">
            <input type="checkbox" checked={isFeatured} onChange={(e) => setIsFeatured(e.target.checked)} disabled={!canEdit} />
            مقال مميز
          </label>
          <label className="checkbox-label min-h-scale-38px-0d8931 flex items-center gap-2 text-tone-56615f text-xs">
            <input type="checkbox" checked={isBreaking} onChange={(e) => setIsBreaking(e.target.checked)} disabled={!canEdit} />
            خبر عاجل
          </label>
        </div>
        {canPublish && (
          <div className="sidebar-panel border border-tone-e2e0d8 rounded-radius-10px bg-white p-4">
            <h3>حالة النشر</h3>
            <select
              className="dash-select w-full py-scale-9px-22be94 px-3 border border-tone-d9d7d0 rounded-radius-6px text-sm text-tone-192324 bg-white box-border"
              value={status}
              onChange={(event) => setStatus(event.target.value)}
            >
              <option value="DRAFT">مسودة</option>
              <option value="PUBLISHED">منشور</option>
              <option value="SCHEDULED">مجدول</option>
              <option value="ARCHIVED">مؤرشف</option>
            </select>
            {status === 'SCHEDULED' && (
              <label className="mt-3 block text-xs leading-6 text-tone-69716d">
                تاريخ ووقت النشر المجدول
                <input
                  type="datetime-local"
                  value={scheduledAt}
                  onChange={(event) => setScheduledAt(event.target.value)}
                  className="dash-input mt-1 w-full py-scale-9px-22be94 px-3 border border-tone-d9d7d0 rounded-radius-6px text-sm text-tone-192324 bg-white box-border"
                />
              </label>
            )}
          </div>
        )}
        <div className="sidebar-panel border border-tone-e2e0d8 rounded-radius-10px bg-white p-4">
          <h3>اسم الكاتب</h3>
          <p className="mt-0 mb-3 text-xs leading-6 text-tone-69716d">
            الاسم الظاهر للقارئ. حسابك في اللوحة يسجّل أنك من أدخل المقال، ولا يُطبع ككاتب إلا إذا اخترته هنا.
          </p>
          <select
            className="dash-select w-full py-scale-9px-22be94 px-3 border border-tone-d9d7d0 rounded-radius-6px text-sm text-tone-192324 bg-white box-border"
            value={authorId}
            disabled={!canEdit}
            onChange={(event) => setAuthorId(event.target.value)}
          >
            <option value="">بدون اسم كاتب</option>
            {authors.map((author) => (
              <option key={author.id} value={author.id}>{author.name}</option>
            ))}
          </select>
          {canEdit && (
            <Link href="/dashboard/authors/new" className="mt-3 inline-flex text-xs font-semibold text-brand">
              إضافة كاتب جديد
            </Link>
          )}
        </div>
        <div className="sidebar-panel border border-tone-e2e0d8 rounded-radius-10px bg-white p-4">
          <h3>الأقسام</h3>
          {categories.length === 0 ? (
            <p>لا توجد أقسام متاحة.</p>
          ) : (
            <div className="article-category-options grid gap-2">
              {categories.filter((category) => !category.parentId).map((parent) => {
                const children = categories.filter((category) => category.parentId === parent.id)
                return (
                  <div key={parent.id} className="article-category-group">
                    <label className="checkbox-label min-h-scale-38px-0d8931 flex items-center gap-2 text-tone-56615f text-xs">
                      <input
                        type="checkbox"
                        checked={selectedCategoryIds.includes(parent.id)}
                        disabled={!canEdit}
                        onChange={(event) => {
                          setSelectedCategoryIds((current) => event.target.checked
                            ? [...current, parent.id]
                            : current.filter((id) => id !== parent.id))
                        }}
                      />
                      {parent.name}
                    </label>
                    {children.map((child) => (
                      <label key={child.id} className="checkbox-label article-subcategory-option min-h-scale-38px-0d8931 flex items-center gap-2 text-tone-56615f text-xs ps-5">
                        <input
                          type="checkbox"
                          checked={selectedCategoryIds.includes(child.id)}
                          disabled={!canEdit}
                          onChange={(event) => {
                            setSelectedCategoryIds((current) => event.target.checked
                              ? [...current, child.id]
                              : current.filter((id) => id !== child.id))
                          }}
                        />
                        {child.name}
                      </label>
                    ))}
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
