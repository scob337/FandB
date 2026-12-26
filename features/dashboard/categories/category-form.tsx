'use client'

import { useRouter } from 'next/navigation'
import { useState, type FormEvent } from 'react'
import { toast } from '@/lib/toast'

type CategoryOption = {
  id: string
  slug: string
  parentId: string | null
  translations: Array<{ locale: string; name: string }>
}

export function CategoryForm({ categories }: { categories: CategoryOption[] }) {
  const router = useRouter()
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setSubmitting(true)
    const form = new FormData(event.currentTarget)
    try {
      const response = await fetch('/api/v1/dashboard/categories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          slug: form.get('slug'),
          sortOrder: Number(form.get('sortOrder') || 0),
          parentId: form.get('parentId') || null,
          nameAr: form.get('nameAr'),
          nameEn: form.get('nameEn'),
        }),
      })
      if (!response.ok) throw new Error('تعذر إضافة القسم')
      toast.success('تمت إضافة القسم بنجاح')
      event.currentTarget.reset()
      router.refresh()
    } catch (caught) {
      const message = caught instanceof Error ? caught.message : 'تعذر إضافة القسم'
      setError(message)
      toast.error(message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form className="dash-form" onSubmit={handleSubmit}>
      <div className="dash-form-row grid grid-cols-columns-1fr-1fr-ead106 gap-4 max-768:grid-cols-1">
        <div className="dash-form-group mb-5">
          <label className="dash-label block text-xs font-semibold text-tone-56615f mb-scale-6px-d6eb23 tracking-tracking-0-04em-a3adac" htmlFor="category-parent">القسم الرئيسي (اختياري)</label>
          <select id="category-parent" name="parentId" className="dash-select w-full py-scale-9px-22be94 px-3 border border-tone-d9d7d0 rounded-radius-6px text-sm text-tone-192324 bg-white box-border focus:outline-offset-[1px] focus:border-transparent">
            <option value="">قسم رئيسي</option>
            {categories.filter((category) => !category.parentId).map((category) => (
              <option key={category.id} value={category.id}>
                {category.translations.find((translation) => translation.locale === 'ar')?.name ?? category.slug}
              </option>
            ))}
          </select>
        </div>
        <div className="dash-form-group mb-5">
          <label className="dash-label block text-xs font-semibold text-tone-56615f mb-scale-6px-d6eb23 tracking-tracking-0-04em-a3adac" htmlFor="category-order">الترتيب</label>
          <input id="category-order" name="sortOrder" type="number" className="dash-input w-full py-scale-9px-22be94 px-3 border border-tone-d9d7d0 rounded-radius-6px text-sm text-tone-192324 bg-white box-border focus:outline-offset-[1px] focus:border-transparent" defaultValue="0" />
        </div>
      </div>
      <div className="dash-form-row grid grid-cols-columns-1fr-1fr-ead106 gap-4 max-768:grid-cols-1">
        <div className="dash-form-group mb-5">
          <label className="dash-label block text-xs font-semibold text-tone-56615f mb-scale-6px-d6eb23 tracking-tracking-0-04em-a3adac" htmlFor="category-ar">الاسم بالعربية</label>
          <input id="category-ar" name="nameAr" className="dash-input w-full py-scale-9px-22be94 px-3 border border-tone-d9d7d0 rounded-radius-6px text-sm text-tone-192324 bg-white box-border focus:outline-offset-[1px] focus:border-transparent" required />
        </div>
        <div className="dash-form-group mb-5">
          <label className="dash-label block text-xs font-semibold text-tone-56615f mb-scale-6px-d6eb23 tracking-tracking-0-04em-a3adac" htmlFor="category-en">الاسم بالإنجليزية</label>
          <input id="category-en" name="nameEn" className="dash-input w-full py-scale-9px-22be94 px-3 border border-tone-d9d7d0 rounded-radius-6px text-sm text-tone-192324 bg-white box-border focus:outline-offset-[1px] focus:border-transparent" required />
        </div>
      </div>
      <div className="dash-form-group mb-5">
        <label className="dash-label block text-xs font-semibold text-tone-56615f mb-scale-6px-d6eb23 tracking-tracking-0-04em-a3adac" htmlFor="category-slug">الرابط المختصر (Slug)</label>
        <input id="category-slug" name="slug" className="dash-input w-full py-scale-9px-22be94 px-3 border border-tone-d9d7d0 rounded-radius-6px text-sm text-tone-192324 bg-white box-border focus:outline-offset-[1px] focus:border-transparent" required placeholder="example-category" />
      </div>
      {error && <p className="dash-form-error mt-0 mr-0 mb-3 ml-0 rounded-radius-6px py-2 px-scale-10px-933cc7 text-xs" role="alert">{error}</p>}
      <button type="submit" className="btn-primary items-center gap-scale-6px-d6eb23 py-scale-9px-22be94 px-scale-18px-6d27d5 text-13 font-semibold cursor-pointer transition-[background_0.15s] no-underline disabled:opacity-[0.65] disabled:cursor-wait" disabled={submitting}>
        {submitting ? 'جارٍ الإضافة...' : '+ إضافة قسم'}
      </button>
    </form>
  )
}
