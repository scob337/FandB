'use client'

import { useMemo, useState, type ChangeEvent, type FormEvent } from 'react'
import { useRouter } from 'next/navigation'
import { useDispatch } from 'react-redux'
import { Image as ImageIcon, Pencil, Search, Trash2, Upload, Video } from 'lucide-react'
import Image from 'next/image'
import { mediaApi } from '@/lib/api/mediaApi'
import type { AppDispatch } from '@/lib/store'
import { toast } from '@/lib/toast'

type MediaItem = {
  id: string
  type: 'IMAGE' | 'VIDEO' | 'PDF' | 'DOCUMENT'
  filename: string
  url: string
  size: number
  altText: string | null
  caption: string | null
}

export function MediaLibrary({
  media,
  readOnly = false,
  allowUpload = true,
  allowDelete = true,
}: {
  media: MediaItem[]
  readOnly?: boolean
  allowUpload?: boolean
  allowDelete?: boolean
}) {
  const router = useRouter()
  const dispatch = useDispatch<AppDispatch>()
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState<'ALL' | MediaItem['type']>('ALL')
  const [uploading, setUploading] = useState(false)
  const [editing, setEditing] = useState<MediaItem | null>(null)
  const [altText, setAltText] = useState('')
  const [caption, setCaption] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const visibleMedia = useMemo(() => media.filter((item) => {
    const matchesFilter = filter === 'ALL' || item.type === filter
    const query = search.trim().toLowerCase()
    return matchesFilter && (!query || [
      item.filename,
      item.altText ?? '',
      item.caption ?? '',
    ].some((value) => value.toLowerCase().includes(query)))
  }), [media, search, filter])

  async function handleUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    if (!file) return
    setUploading(true)
    setError('')
    const form = new FormData()
    form.set('file', file)
    form.set('altText', file.name)
    try {
      const response = await fetch('/api/v1/dashboard/upload', { method: 'POST', body: form })
      const body = await response.json().catch(() => null)
      if (!response.ok) throw new Error(body?.error?.message || 'تعذر رفع الملف')
      toast.success('تم رفع الملف بنجاح')
      dispatch(mediaApi.util.invalidateTags(['Media']))
      router.refresh()
    } catch (caught) {
      const message = caught instanceof Error ? caught.message : 'تعذر رفع الملف'
      setError(message)
      toast.error(message)
    } finally {
      setUploading(false)
      event.target.value = ''
    }
  }

  async function handleDelete(item: MediaItem) {
    if (!window.confirm(`حذف الملف ${item.filename}؟`)) return
    setError('')
    try {
      const response = await fetch(`/api/v1/dashboard/media/${item.id}`, { method: 'DELETE' })
      const body = await response.json().catch(() => null)
      if (!response.ok) throw new Error(body?.error?.message || 'تعذر حذف الملف')
      toast.success('تم حذف الملف بنجاح')
      dispatch(mediaApi.util.invalidateTags(['Media']))
      router.refresh()
    } catch (caught) {
      const message = caught instanceof Error ? caught.message : 'تعذر حذف الملف'
      setError(message)
      toast.error(message)
    }
  }

  async function handleSaveMetadata(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!editing) return
    setSaving(true)
    setError('')
    try {
      const response = await fetch(`/api/v1/dashboard/media/${editing.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ altText, caption }),
      })
      const body = await response.json().catch(() => null)
      if (!response.ok) throw new Error(body?.error?.message || 'تعذر حفظ بيانات الملف')
      toast.success('تم حفظ بيانات الملف بنجاح')
      setEditing(null)
      dispatch(mediaApi.util.invalidateTags(['Media']))
      router.refresh()
    } catch (caught) {
      const message = caught instanceof Error ? caught.message : 'تعذر حفظ بيانات الملف'
      setError(message)
      toast.error(message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="media-library">
      <div className="media-library-toolbar mb-scale-14px-d65225 flex items-center gap-scale-10px-933cc7 flex-wrap max-768:items-stretch">
        <label className="admin-crud-search [width:min(380px,_100%)] h-10 flex items-center gap-2 py-0 px-3 border border-tone-d9d7d0 rounded-radius-8px bg-white text-tone-69716d">
          <Search size={16} />
          <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="البحث في المكتبة..." />
        </label>
        <div className="media-filter-group flex items-center gap-scale-5px-d176fd flex-wrap">
          {(['ALL', 'IMAGE', 'VIDEO', 'PDF', 'DOCUMENT'] as const).map((value) => (
            <button type="button" key={value} className={filter === value ? 'active' : ''} onClick={() => setFilter(value)}>
              {value === 'ALL' ? 'الكل' : value}
            </button>
          ))}
        </div>
        {!readOnly && allowUpload && (
          <label className="btn-primary media-upload-button items-center gap-scale-6px-d6eb23 py-scale-9px-22be94 px-scale-18px-6d27d5 text-13 font-semibold cursor-pointer transition-[background_0.15s] no-underline disabled:opacity-[0.65] disabled:cursor-wait ms-auto max-768:ms-0">
            <Upload size={16} />
            {uploading ? 'جارٍ الرفع...' : 'رفع من الجهاز'}
            <input type="file" accept="image/*,video/*,.pdf,.doc,.docx" onChange={handleUpload} disabled={uploading} />
          </label>
        )}
      </div>
      {error && <p className="dash-form-error mt-0 mr-0 mb-3 ml-0 rounded-radius-6px py-2 px-scale-10px-933cc7 text-xs" role="alert">{error}</p>}
      <div className="media-library-grid grid grid-cols-[repeat(auto-fill,_minmax(190px,_1fr))] gap-scale-14px-d65225">
        {visibleMedia.map((item) => (
          <article className="media-library-card overflow-hidden border border-tone-e2e0d8 rounded-radius-10px bg-white shadow-elevation-0-8px-22px-rgba-36-48-47-c1eca8" key={item.id}>
            <div className="media-library-preview relative h-scale-150px-b5d10d bg-tone-efede7 overflow-hidden">
              {item.type === 'IMAGE' ? (
                <Image
                  src={item.url}
                  alt={item.altText || item.filename}
                  fill
                  unoptimized
                  sizes="190px"
                />
              ) : item.type === 'VIDEO' ? (
                <video src={item.url} controls preload="metadata" />
              ) : (
                <div className="media-library-document h-full grid content-center gap-2 text-tone-69716d">
                  {item.type === 'PDF' ? <ImageIcon size={24} /> : <Video size={24} />}
                  <strong>{item.type}</strong>
                </div>
              )}
              {!readOnly && (allowUpload || allowDelete) && (
                <>
                  {allowUpload && <button
                    type="button"
                    className="media-edit-button absolute top-2 w-8 h-8 border-0 rounded-radius-7px grid opacity-[0] transition-[opacity_0.15s] cursor-pointer start-2 text-tone-263d3d"
                    aria-label={`تعديل بيانات ${item.filename}`}
                    onClick={() => {
                      setEditing(item)
                      setAltText(item.altText ?? '')
                      setCaption(item.caption ?? '')
                      setError('')
                    }}
                  >
                    <Pencil size={14} />
                  </button>}
                  {allowDelete && <button type="button" className="media-delete-button absolute top-2 w-8 h-8 border-0 rounded-radius-7px grid opacity-[0] transition-[opacity_0.15s] cursor-pointer end-2 text-tone-81201a" aria-label={`حذف ${item.filename}`} onClick={() => handleDelete(item)}>
                    <Trash2 size={14} />
                  </button>}
                </>
              )}
            </div>
            <div className="media-library-info [min-height:54px] py-scale-9px-22be94 px-scale-10px-933cc7 flex flex-col gap-1">
              <strong title={item.filename}>{item.filename}</strong>
              <span>{(item.size / 1024).toFixed(1)} KB</span>
            </div>
          </article>
        ))}
        {visibleMedia.length === 0 && (
          <div className="dash-card bg-white border border-tone-e2e0d8 rounded-radius-8px py-5 px-6 col-span-full text-center p-10" >
            لا توجد وسائط مطابقة
          </div>
        )}
      </div>
      {editing && (
        <div className="admin-crud-modal-backdrop fixed inset-0 z-[100] grid p-5 backdrop-blur-[5px]" role="presentation" onMouseDown={(event) => {
          if (event.target === event.currentTarget) setEditing(null)
        }}>
          <section className="admin-crud-modal [width:min(620px,_100%)] [max-height:calc(100vh_-_40px)] overflow-y-auto border border-tone-rgba-255-255-255-0-7-bb8474 rounded-radius-12px bg-tone-fffdfa shadow-elevation-0-24px-70px-rgba-16-33-3-03a84c" role="dialog" aria-modal="true" aria-label="تعديل بيانات الوسيط">
            <div className="admin-crud-modal-header [min-height:74px] py-scale-14px-d65225 px-scale-18px-6d27d5 border-b border-tone-eeeae2 flex items-center justify-between">
              <div>
                <p>تعديل بيانات الملف</p>
                <h2>{editing.filename}</h2>
              </div>
              <button type="button" aria-label="إغلاق" onClick={() => setEditing(null)}>×</button>
            </div>
            <form className="dash-form" onSubmit={handleSaveMetadata}>
              <label className="dash-form-group mb-5">
                <span className="dash-label block text-xs font-semibold text-tone-56615f mb-scale-6px-d6eb23 tracking-tracking-0-04em-a3adac">النص البديل</span>
                <input className="dash-input w-full py-scale-9px-22be94 px-3 border border-tone-d9d7d0 rounded-radius-6px text-sm text-tone-192324 bg-white box-border focus:outline-offset-[1px] focus:border-transparent" value={altText} onChange={(event) => setAltText(event.target.value)} />
              </label>
              <label className="dash-form-group mb-5">
                <span className="dash-label block text-xs font-semibold text-tone-56615f mb-scale-6px-d6eb23 tracking-tracking-0-04em-a3adac">الوصف</span>
                <textarea className="dash-textarea w-full py-scale-9px-22be94 px-3 border border-tone-d9d7d0 rounded-radius-6px text-sm text-tone-192324 bg-white box-border focus:outline-offset-[1px] focus:border-transparent min-h-25 resize-y" rows={3} value={caption} onChange={(event) => setCaption(event.target.value)} />
              </label>
              {error && <p className="dash-form-error mt-0 mr-0 mb-3 ml-0 rounded-radius-6px py-2 px-scale-10px-933cc7 text-xs" role="alert">{error}</p>}
              <div className="admin-crud-modal-actions flex items-center justify-end gap-2 pt-1">
                <button type="button" className="btn-secondary inline-flex items-center gap-scale-6px-d6eb23 py-2 px-4 bg-transparent text-tone-182b2c text-13 border border-tone-d9d7d0 rounded-radius-6px cursor-pointer transition-[background_0.15s] no-underline hover:bg-tone-f0ede6" onClick={() => setEditing(null)}>إلغاء</button>
                <button type="submit" className="btn-primary items-center gap-scale-6px-d6eb23 py-scale-9px-22be94 px-scale-18px-6d27d5 text-13 font-semibold cursor-pointer transition-[background_0.15s] no-underline disabled:opacity-[0.65] disabled:cursor-wait" disabled={saving}>
                  {saving ? 'جارٍ الحفظ...' : 'حفظ'}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </div>
  )
}
