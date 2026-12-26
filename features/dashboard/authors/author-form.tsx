'use client'

import { useState, type FormEvent } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ImagePicker } from '@/components/dashboard/image-picker'
import { toast } from '@/lib/toast'

export type AuthorArticleLink = {
  id: string
  title: string
  slug: string
}

export type AuthorFormValues = {
  slug: string
  avatarUrl: string
  twitterUrl: string
  linkedinUrl: string
  isActive: boolean
  nameAr: string
  nameEn: string
  bioAr: string
  bioEn: string
  titleAr: string
  titleEn: string
}

const emptyAuthor = (): AuthorFormValues => ({
  slug: '',
  avatarUrl: '',
  twitterUrl: '',
  linkedinUrl: '',
  isActive: true,
  nameAr: '',
  nameEn: '',
  bioAr: '',
  bioEn: '',
  titleAr: '',
  titleEn: '',
})

const arabicLetters: Record<string, string> = {
  ا: 'a', أ: 'a', إ: 'i', آ: 'a', ب: 'b', ت: 't', ث: 'th', ج: 'j', ح: 'h', خ: 'kh',
  د: 'd', ذ: 'dh', ر: 'r', ز: 'z', س: 's', ش: 'sh', ص: 's', ض: 'd', ط: 't', ظ: 'z',
  ع: 'a', غ: 'gh', ف: 'f', ق: 'q', ك: 'k', ل: 'l', م: 'm', ن: 'n', ه: 'h', و: 'w',
  ي: 'y', ء: '', ة: 'h', ى: 'a', ئ: 'y', ؤ: 'w',
}

function createSlug(value: string): string {
  return Array.from(value.normalize('NFKD'))
    .map((char) => arabicLetters[char] ?? char)
    .join('')
    .toLowerCase()
    .replace(/[\u064B-\u065F]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60)
}

export function AuthorForm({
  authorId,
  initialValues,
  articles = [],
}: {
  authorId?: string
  initialValues?: AuthorFormValues
  articles?: AuthorArticleLink[]
}) {
  const router = useRouter()
  const [values, setValues] = useState<AuthorFormValues>(initialValues ?? emptyAuthor())
  const [slugEdited, setSlugEdited] = useState(Boolean(initialValues?.slug))
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  function update(field: keyof AuthorFormValues, value: string | boolean) {
    setValues((current) => {
      const next = { ...current, [field]: value }
      if (field === 'nameAr' && typeof value === 'string' && !slugEdited) {
        next.slug = createSlug(value)
      }
      return next
    })
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    if (values.nameAr.trim().length < 2 || values.nameEn.trim().length < 2) {
      setError('اكتب اسم الكاتب بالعربية والإنجليزية.')
      return
    }
    if (values.slug.trim().length < 2) {
      setError('أضف رابطاً مختصراً لصفحة الكاتب.')
      return
    }

    setSubmitting(true)
    try {
      const response = await fetch(
        authorId ? `/api/v1/dashboard/authors/${authorId}` : '/api/v1/dashboard/authors',
        {
          method: authorId ? 'PUT' : 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            slug: values.slug.trim(),
            nameAr: values.nameAr.trim(),
            nameEn: values.nameEn.trim(),
            titleAr: values.titleAr.trim(),
            titleEn: values.titleEn.trim(),
            bioAr: values.bioAr.trim(),
            bioEn: values.bioEn.trim(),
            avatarUrl: values.avatarUrl.trim(),
            twitterUrl: values.twitterUrl.trim(),
            linkedinUrl: values.linkedinUrl.trim(),
            isActive: values.isActive,
          }),
        },
      )
      const body = await response.json().catch(() => null)
      if (!response.ok) {
        throw new Error(body?.error?.message || 'تعذر حفظ بيانات الكاتب')
      }
      toast.success(authorId ? 'تم تعديل الكاتب بنجاح' : 'تمت إضافة الكاتب بنجاح')
      router.push('/dashboard/authors')
      router.refresh()
    } catch (caught) {
      const message = caught instanceof Error ? caught.message : 'تعذر حفظ بيانات الكاتب'
      setError(message)
      toast.error(message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form className="dash-form max-w-4xl" onSubmit={handleSubmit}>
      <p className="mt-0 mb-6 text-sm leading-7 text-tone-56615f">
        هذا الملف هو الاسم الذي يظهر على المقال. الكاتب لا يدخل إلى لوحة التحكم؛ فريق التحرير يستلم المادة ويراجعها ثم ينشرها بهذا الاسم.
      </p>

      <div className="dash-form-row grid grid-cols-columns-1fr-1fr-ead106 gap-4 max-768:grid-cols-1">
        <div className="dash-form-group mb-5">
          <label className="dash-label block text-xs font-semibold text-tone-56615f mb-scale-6px-d6eb23" htmlFor="author-name-ar">الاسم بالعربية</label>
          <input id="author-name-ar" className="dash-input w-full py-scale-9px-22be94 px-3 border border-tone-d9d7d0 rounded-radius-6px text-sm text-tone-192324 bg-white box-border" value={values.nameAr} onChange={(event) => update('nameAr', event.target.value)} required />
        </div>
        <div className="dash-form-group mb-5">
          <label className="dash-label block text-xs font-semibold text-tone-56615f mb-scale-6px-d6eb23" htmlFor="author-name-en">الاسم بالإنجليزية</label>
          <input id="author-name-en" className="dash-input w-full py-scale-9px-22be94 px-3 border border-tone-d9d7d0 rounded-radius-6px text-sm text-tone-192324 bg-white box-border" value={values.nameEn} onChange={(event) => update('nameEn', event.target.value)} required dir="ltr" />
        </div>
      </div>

      <div className="dash-form-row grid grid-cols-columns-1fr-1fr-ead106 gap-4 max-768:grid-cols-1">
        <div className="dash-form-group mb-5">
          <label className="dash-label block text-xs font-semibold text-tone-56615f mb-scale-6px-d6eb23" htmlFor="author-title-ar">المسمى بالعربية</label>
          <input id="author-title-ar" className="dash-input w-full py-scale-9px-22be94 px-3 border border-tone-d9d7d0 rounded-radius-6px text-sm text-tone-192324 bg-white box-border" value={values.titleAr} onChange={(event) => update('titleAr', event.target.value)} placeholder="مثال: كاتب ومحلل اقتصادي" />
        </div>
        <div className="dash-form-group mb-5">
          <label className="dash-label block text-xs font-semibold text-tone-56615f mb-scale-6px-d6eb23" htmlFor="author-title-en">المسمى بالإنجليزية</label>
          <input id="author-title-en" className="dash-input w-full py-scale-9px-22be94 px-3 border border-tone-d9d7d0 rounded-radius-6px text-sm text-tone-192324 bg-white box-border" value={values.titleEn} onChange={(event) => update('titleEn', event.target.value)} dir="ltr" />
        </div>
      </div>

      <div className="dash-form-group mb-5">
        <label className="dash-label block text-xs font-semibold text-tone-56615f mb-scale-6px-d6eb23" htmlFor="author-bio-ar">نبذة عن الكاتب بالعربية</label>
        <textarea id="author-bio-ar" className="dash-textarea w-full py-scale-9px-22be94 px-3 border border-tone-d9d7d0 rounded-radius-6px text-sm text-tone-192324 bg-white box-border min-h-28 resize-y" value={values.bioAr} onChange={(event) => update('bioAr', event.target.value)} />
      </div>
      <div className="dash-form-group mb-5">
        <label className="dash-label block text-xs font-semibold text-tone-56615f mb-scale-6px-d6eb23" htmlFor="author-bio-en">نبذة عن الكاتب بالإنجليزية</label>
        <textarea id="author-bio-en" className="dash-textarea w-full py-scale-9px-22be94 px-3 border border-tone-d9d7d0 rounded-radius-6px text-sm text-tone-192324 bg-white box-border min-h-28 resize-y" value={values.bioEn} onChange={(event) => update('bioEn', event.target.value)} dir="ltr" />
      </div>

      <div className="dash-form-group mb-5">
        <label className="dash-label block text-xs font-semibold text-tone-56615f mb-scale-6px-d6eb23" htmlFor="author-slug">رابط صفحة الكاتب</label>
        <input
          id="author-slug"
          className="dash-input w-full py-scale-9px-22be94 px-3 border border-tone-d9d7d0 rounded-radius-6px text-sm text-tone-192324 bg-white box-border"
          value={values.slug}
          onChange={(event) => {
            setSlugEdited(true)
            update('slug', event.target.value)
          }}
          dir="ltr"
          required
        />
        {values.slug ? (
          <p className="mt-2 mb-0 text-xs text-tone-69716d" dir="ltr">/ar/author/{values.slug}</p>
        ) : null}
      </div>

      <ImagePicker label="صورة الكاتب" value={values.avatarUrl} onChange={(avatarUrl) => update('avatarUrl', avatarUrl)} hint="مقاس مقترح: 400×400 بكسل (صورة مربعة)" />

      <div className="dash-form-row grid grid-cols-columns-1fr-1fr-ead106 gap-4 max-768:grid-cols-1">
        <div className="dash-form-group mb-5">
          <label className="dash-label block text-xs font-semibold text-tone-56615f mb-scale-6px-d6eb23" htmlFor="author-x">رابط X</label>
          <input id="author-x" type="url" className="dash-input w-full py-scale-9px-22be94 px-3 border border-tone-d9d7d0 rounded-radius-6px text-sm text-tone-192324 bg-white box-border" value={values.twitterUrl} onChange={(event) => update('twitterUrl', event.target.value)} dir="ltr" />
        </div>
        <div className="dash-form-group mb-5">
          <label className="dash-label block text-xs font-semibold text-tone-56615f mb-scale-6px-d6eb23" htmlFor="author-linkedin">رابط LinkedIn</label>
          <input id="author-linkedin" type="url" className="dash-input w-full py-scale-9px-22be94 px-3 border border-tone-d9d7d0 rounded-radius-6px text-sm text-tone-192324 bg-white box-border" value={values.linkedinUrl} onChange={(event) => update('linkedinUrl', event.target.value)} dir="ltr" />
        </div>
      </div>

      <label className="admin-crud-checkbox min-h-scale-42px-21a814 mb-5 flex items-center gap-2 text-tone-56615f text-13 font-bold">
        <input type="checkbox" checked={values.isActive} onChange={(event) => update('isActive', event.target.checked)} />
        <span>إظهار الكاتب في الموقع</span>
      </label>

      {articles.length > 0 && (
        <div className="mb-6 rounded-radius-8px border border-tone-e2e0d8 bg-white p-4">
          <h2 className="mt-0 mb-3 text-sm font-bold text-tone-182b2c">مقالات منشورة بهذا الاسم</h2>
          <ul className="m-0 grid list-none gap-2 p-0">
            {articles.map((article) => (
              <li key={article.id} className="flex flex-wrap items-center justify-between gap-3 text-sm">
                <span>{article.title}</span>
                <span className="flex gap-3">
                  <Link href={`/ar/article/${article.slug}`} className="text-brand" target="_blank">عرض المقال</Link>
                  <Link href={`/dashboard/articles/${article.id}/edit`} className="text-brand">تعديل المقال</Link>
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {error && <p className="dash-form-error mt-0 mr-0 mb-3 ml-0 rounded-radius-6px py-2 px-scale-10px-933cc7 text-xs" role="alert">{error}</p>}

      <div className="flex items-center gap-3">
        <button type="submit" className="btn-primary items-center gap-scale-6px-d6eb23 py-scale-9px-22be94 px-scale-18px-6d27d5 text-13 font-semibold cursor-pointer no-underline disabled:opacity-[0.65]" disabled={submitting}>
          {submitting ? 'جارٍ الحفظ...' : authorId ? 'حفظ بيانات الكاتب' : 'إضافة الكاتب'}
        </button>
        <Link href="/dashboard/authors" className="btn-secondary inline-flex items-center py-2 px-4 text-13 no-underline">إلغاء</Link>
      </div>
    </form>
  )
}
